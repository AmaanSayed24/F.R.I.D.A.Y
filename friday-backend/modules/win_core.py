import os
import sys
import json
import subprocess
import logging
import urllib.parse
import urllib.request
import re
import webbrowser
import comtypes
from ctypes import cast, POINTER
from comtypes import CLSCTX_ALL
from pycaw.pycaw import AudioUtilities, IAudioEndpointVolume

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("win_core")

REGISTRY_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "config", "registry.json")

def get_volume_interface():
    """Helper to activate and retrieve the pycaw volume control interface."""
    try:
        comtypes.CoInitialize()
        devices = AudioUtilities.GetSpeakers()
        return devices.EndpointVolume
    except Exception as e:
        logger.error(f"Failed to access sound card volume interface: {e}")
        return None

def get_volume() -> int:
    """Returns the current master volume level as an integer from 0 to 100."""
    volume = get_volume_interface()
    if volume:
        try:
            val = volume.GetMasterVolumeLevelScalar()
            return int(round(val * 100))
        except Exception as e:
            logger.error(f"Error getting volume scalar: {e}")
    return 0

def set_volume(level: int) -> bool:
    """Sets the master volume level (0 to 100)."""
    volume = get_volume_interface()
    if volume:
        try:
            # Clamp level between 0 and 100
            level = max(0, min(100, level))
            volume.SetMasterVolumeLevelScalar(level / 100.0, None)
            logger.info(f"Master volume set to {level}%")
            return True
        except Exception as e:
            logger.error(f"Error setting volume scalar: {e}")
    return False

def toggle_mute(mute: bool) -> bool:
    """Mutes or unmutes the master volume."""
    volume = get_volume_interface()
    if volume:
        try:
            volume.SetMute(1 if mute else 0, None)
            logger.info(f"Master volume {'muted' if mute else 'unmuted'}")
            return True
        except Exception as e:
            logger.error(f"Error setting mute status: {e}")
    return False

def load_registry() -> dict:
    """Loads the application registry from registry.json."""
    if os.path.exists(REGISTRY_PATH):
        try:
            with open(REGISTRY_PATH, "r") as f:
                return json.load(f)
        except Exception as e:
            logger.error(f"Failed to load registry: {e}")
    return {}

def launch_app(app_key: str) -> str:
    """
    Launches an application based on key mapped in registry.json.
    Falls back to trying to start it directly if not found in registry.
    """
    registry = load_registry()
    app_command = registry.get(app_key.lower(), app_key)

    try:
        # Check if it looks like a web URL or explorer link to a URL
        if app_command.startswith("http://") or app_command.startswith("https://"):
            webbrowser.open(app_command)
            logger.info(f"Launched web URL via webbrowser: {app_command}")
            return f"Successfully opened {app_key} in web browser."
        elif app_command.lower().startswith("explorer.exe http://") or app_command.lower().startswith("explorer.exe https://"):
            url = app_command.split(" ", 1)[1]
            webbrowser.open(url)
            logger.info(f"Launched URL via webbrowser: {url}")
            return f"Successfully opened {app_key} in web browser."
        elif " " not in app_command:
            # os.startfile opens files, executables, URLs, and protocol links (e.g., whatsapp:)
            os.startfile(app_command)
            logger.info(f"Launched application via startfile: {app_command}")
            return f"Successfully opened {app_key}."
        else:
            # If arguments/spaces exist, launch via subprocess shell
            subprocess.Popen(app_command, shell=True)
            logger.info(f"Launched application via subprocess: {app_command}")
            return f"Successfully opened {app_key} via command runner."
    except Exception as e:
        error_msg = f"Failed to launch {app_key} ({app_command}): {e}"
        logger.error(error_msg)
        return error_msg

def run_shell(command: str) -> str:
    """Runs a terminal command safely in the background, returning stderr/stdout."""
    try:
        logger.info(f"Executing shell command: {command}")
        result = subprocess.run(command, shell=True, capture_output=True, text=True, timeout=15)
        output = (result.stdout + "\n" + result.stderr).strip()
        if not output:
            return "Command executed successfully with no output."
        return output
    except subprocess.TimeoutExpired:
        logger.error(f"Shell command timed out: {command}")
        return "Command timed out after 15 seconds."
    except Exception as e:
        logger.error(f"Error executing shell command: {e}")
        return f"Shell command execution error: {e}"

def trigger_antigravity() -> str:
    """Triggers the Python antigravity comic easter egg."""
    try:
        import antigravity
        logger.info("Antigravity triggered!")
        return "Antigravity mechanism activated. Initiating python flight protocols..."
    except Exception as e:
        logger.error(f"Failed to activate antigravity: {e}")
        return f"Antigravity failure: {e}"

def play_media(query: str, source: str = "youtube") -> str:
    """
    Searches for and plays a song, music, video, or media on YouTube or web browser.
    Use this tool whenever the user asks to play a song, play music, or play a video on YouTube.
    """
    try:
        logger.info(f"Searching media to play: '{query}' on {source}")
        query_clean = query.strip()
        
        # If query is already a direct URL
        if query_clean.startswith("http://") or query_clean.startswith("https://"):
            webbrowser.open(query_clean)
            return f"Playing URL directly: {query_clean}"
            
        if source.lower() == "spotify":
            spotify_url = f"https://open.spotify.com/search/{urllib.parse.quote(query_clean)}"
            webbrowser.open(spotify_url)
            return f"Opened Spotify search for '{query_clean}', sir."
            
        # Default: YouTube
        query_encoded = urllib.parse.quote(query_clean)
        search_url = f"https://www.youtube.com/results?search_query={query_encoded}"
        
        try:
            req = urllib.request.Request(
                search_url, 
                headers={
                    'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1',
                    'Accept-Language': 'en-US,en;q=0.9'
                }
            )
            with urllib.request.urlopen(req, timeout=6) as response:
                html = response.read().decode('utf-8', errors='ignore')
                
            # Find video IDs across mobile and desktop response structures
            video_ids = re.findall(r'/watch\?v=([a-zA-Z0-9_-]{11})', html)
            if not video_ids:
                video_ids = re.findall(r'"videoId":"([a-zA-Z0-9_-]{11})"', html)
            if not video_ids:
                video_ids = re.findall(r'watch\?v=([a-zA-Z0-9_-]{11})', html)
                
            if video_ids:
                # Deduplicate while preserving order
                seen = set()
                unique_ids = [vid for vid in video_ids if not (vid in seen or seen.add(vid))]
                
                if unique_ids:
                    first_video_id = unique_ids[0]
                    video_url = f"https://www.youtube.com/watch?v={first_video_id}"
                    logger.info(f"Playing YouTube video: {video_url}")
                    webbrowser.open(video_url)
                    return f"Playing '{query_clean}' on YouTube, sir."
        except Exception as e_fetch:
            logger.warning(f"Direct video ID extraction failed ({e_fetch}), falling back to search page.")
            
        # Fallback: open search results page
        webbrowser.open(search_url)
        return f"Opened YouTube search results for '{query_clean}', sir."
    except Exception as e:
        logger.error(f"Error playing media: {e}")
        return f"Failed to play media: {e}"

if __name__ == "__main__":
    # Self-test
    print("Testing Volume Control...")
    curr_vol = get_volume()
    print(f"Current volume: {curr_vol}")
    set_volume(curr_vol)
    print("Self-test completed successfully.")
