import os
import asyncio
import logging
import ctypes
import time
import threading
import tempfile
import edge_tts

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("speaker")

# Ensure a local temp directory exists for audio files
TEMP_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "temp")
os.makedirs(TEMP_DIR, exist_ok=True)

# Premium Female voices
FEMALE_HINDI_VOICE = "hi-IN-SwaraNeural"
FEMALE_ENGLISH_VOICE = "en-US-EmmaNeural"

def select_voice(text: str) -> str:
    """
    Detects whether the text contains Hindi characters or Hinglish phrases,
    and returns the corresponding female voice identifier.
    """
    # 1. Check for Devanagari characters
    if any('\u0900' <= char <= '\u097f' for char in text):
        return FEMALE_HINDI_VOICE
    
    # 2. Check for common Hinglish helper words/conjunctions
    hinglish_words = {
        "kar", "karo", "do", "kijiye", "hai", "hu", "haan", "nahin", "na", 
        "sirf", "aap", "mera", "ho", "gaya", "chalu", "band", "kholo", 
        "karne", "kar diya", "karoge", "kiya", "diya", "rha", "rhi", "rhe"
    }
    # Clean punctuation and split
    words = set(text.lower().replace(",", "").replace(".", "").replace("?", "").replace("!", "").split())
    if words.intersection(hinglish_words):
        return FEMALE_HINDI_VOICE
        
    return FEMALE_ENGLISH_VOICE

def play_audio_native(file_path: str):
    """
    Plays an MP3 file using the Windows Media Control Interface (MCI).
    This is native, synchronous, and requires zero external python audio packages.
    """
    abs_path = os.path.abspath(file_path)
    alias = f"friday_tts_{int(time.time() * 1000)}"
    
    # Open, play, and close commands for MCI
    open_command = f'open "{abs_path}" type mpegvideo alias {alias}'
    play_command = f'play {alias} wait'
    close_command = f'close {alias}'
    
    try:
        # MCI commands to play audio
        ret = ctypes.windll.winmm.mciSendStringW(open_command, None, 0, 0)
        if ret != 0:
            logger.error(f"MCI open command failed with code {ret}")
            return False
            
        ret = ctypes.windll.winmm.mciSendStringW(play_command, None, 0, 0)
        if ret != 0:
            logger.error(f"MCI play command failed with code {ret}")
            
        ctypes.windll.winmm.mciSendStringW(close_command, None, 0, 0)
        return True
    except Exception as e:
        logger.error(f"Error playing audio native: {e}")
        return False

async def synthesize_text(text: str, voice: str = None, output_path: str = None) -> str:
    """
    Synthesizes text to an MP3 audio file using edge-tts.
    Automatically resolves to a female Hindi or English voice based on content.
    """
    if not voice:
        voice = select_voice(text)
        
    if not output_path:
        output_path = os.path.join(TEMP_DIR, f"speech_{int(time.time())}.mp3")
        
    try:
        logger.info(f"Synthesizing speech for: '{text}' using voice {voice}")
        communicate = edge_tts.Communicate(text, voice)
        await communicate.save(output_path)
        logger.info(f"Saved synthesized speech to {output_path}")
        return output_path
    except Exception as e:
        logger.error(f"Failed to synthesize speech: {e}")
        return ""

def speak_sync(text: str, voice: str = None):
    """
    Synchronously synthesizes text and plays it locally.
    Blocks the thread until finished.
    """
    try:
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        mp3_path = loop.run_until_complete(synthesize_text(text, voice))
        loop.close()
        
        if mp3_path and os.path.exists(mp3_path):
            play_audio_native(mp3_path)
            try:
                os.remove(mp3_path)
            except Exception:
                pass
    except Exception as e:
        logger.error(f"Error in speak_sync: {e}")

def speak(text: str, voice: str = None, background: bool = True):
    """
    F.R.I.D.A.Y. speak function.
    Can be run in background (threaded) to prevent blocking main socket connection loop.
    """
    if background:
        t = threading.Thread(target=speak_sync, args=(text, voice), daemon=True)
        t.start()
    else:
        speak_sync(text, voice)

if __name__ == "__main__":
    # Test TTS
    print("Testing speech synthesis and playback...")
    speak("Greetings sir. Maine system settings configure kar diya hai.", background=False)
    print("Speech test completed.")
