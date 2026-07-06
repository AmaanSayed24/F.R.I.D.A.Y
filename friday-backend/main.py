import os
import logging
import asyncio
import base64
import socketio
import threading
import time
import winsound
from fastapi import FastAPI, Request, Response
from fastapi.responses import HTMLResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

import modules.win_core as win_core
import modules.speaker as speaker
import modules.listener as listener
import modules.agent as agent

# Set up logging configurations
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("main")

# Initialize FastAPI
app = FastAPI(title="F.R.I.D.A.Y. OS Interface Core")

# CORS middleware to allow cross-origin requests from frontends on local network
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Socket.io AsyncServer
sio = socketio.AsyncServer(async_mode='asgi', cors_allowed_origins='*')
socket_app = socketio.ASGIApp(sio, app)

@app.get("/", response_class=HTMLResponse)
async def root():
    """Root landing page explaining that the API is running and directing to the dashboard."""
    return """
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <title>F.R.I.D.A.Y. Core Backend Online</title>
        <style>
            body { background: #020617; color: #22d3ee; font-family: 'Courier New', Courier, monospace; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0; text-align: center; }
            .panel { border: 1px solid rgba(34, 211, 238, 0.4); background: rgba(8, 51, 68, 0.3); padding: 40px 60px; border-radius: 12px; box-shadow: 0 0 30px rgba(34, 211, 238, 0.15); max-width: 500px; }
            h1 { color: #fff; font-size: 24px; letter-spacing: 2px; margin-bottom: 10px; text-shadow: 0 0 10px rgba(34, 211, 238, 0.8); }
            p { font-size: 14px; color: #a5f3fc; line-height: 1.6; margin: 15px 0; }
            .status { display: inline-block; background: rgba(16, 185, 129, 0.2); border: 1px solid #10b981; color: #34d399; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; margin-bottom: 20px; }
            .btn { display: inline-block; background: linear-gradient(135deg, #22d3ee, #06b6d4); color: #000; font-weight: 800; text-decoration: none; padding: 12px 28px; border-radius: 8px; margin-top: 20px; transition: all 0.2s; box-shadow: 0 0 15px rgba(34, 211, 238, 0.5); font-size: 14px; letter-spacing: 1px; }
            .btn:hover { background: #fff; box-shadow: 0 0 25px rgba(255, 255, 255, 0.8); transform: scale(1.05); }
        </style>
    </head>
    <body>
        <div class="panel">
            <div class="status">● NEURAL KERNEL ONLINE</div>
            <h1>F.R.I.D.A.Y. BACKEND</h1>
            <p>The FastAPI backend and real-time Socket.IO communication pipeline are active and listening on port 8000.</p>
            <p>To access the Holographic Voice Overlay and interactive system controls, please launch the frontend dashboard:</p>
            <a class="btn" href="http://localhost:3000">OPEN DASHBOARD (PORT 3000)</a>
        </div>
    </body>
    </html>
    """

@app.get("/favicon.ico", include_in_schema=False)
async def favicon():
    return Response(content=b"", media_type="image/x-icon")

# Global references
main_loop = None
is_friday_speaking = False  # Flag to pause mic listening while speaking

def broadcast_event(event: str, data: dict):
    """Safely dispatches socket events to connected clients from background threads."""
    global main_loop
    if main_loop and main_loop.is_running():
        asyncio.run_coroutine_threadsafe(sio.emit(event, data), main_loop)

# Custom logging handler to stream server logs to connected dashboard consoles
class SocketIOLogHandler(logging.Handler):
    def __init__(self, sio_server):
        super().__init__()
        self.sio = sio_server
        
    def emit(self, record):
        try:
            log_entry = self.format(record)
            loop = asyncio.get_event_loop()
            if loop.is_running():
                asyncio.run_coroutine_threadsafe(
                    self.sio.emit('log_message', {'log': log_entry}),
                    loop
                )
        except Exception:
            pass

# Set up the streaming logger
log_handler = SocketIOLogHandler(sio)
formatter = logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')
log_handler.setFormatter(formatter)
log_handler.setLevel(logging.INFO)

# Attach to project module loggers
for logger_name in ["win_core", "agent", "listener", "speaker", "main"]:
    logging.getLogger(logger_name).addHandler(log_handler)

def play_activation_beep():
    """Futuristic ascending double-beep for voice capture triggers."""
    try:
        winsound.Beep(2000, 100)
        winsound.Beep(3000, 150)
    except Exception:
        pass

def play_deactivation_beep():
    """Futuristic descending double-beep for command execution finish."""
    try:
        winsound.Beep(3000, 100)
        winsound.Beep(2000, 150)
    except Exception:
        pass

def local_wake_word_thread():
    """
    Background loop that continuously records 3-second slices of microphone
    audio from the host PC. When it detects 'Friday', it triggers local voice activation.
    """
    global is_friday_speaking
    
    if not listener.sd_available:
        logger.info("Microphone interface unavailable. continuous local wake-up deactivated.")
        return
        
    logger.info("Continuous vocal wake-up system running in background...")
    
    # Pre-warm local stateful chat session
    local_chat = agent.create_chat_session()
    if not local_chat:
        logger.error("Failed to allocate local Gemini chat session. Wake-up loop aborted.")
        return
        
    while True:
        try:
            # If F.R.I.D.A.Y. is actively speaking, pause mic recording to prevent audio feedback echo loops
            if is_friday_speaking:
                time.sleep(0.5)
                continue
                
            # Capture a short 3-second audio snippet and transcribe
            text = listener.record_and_transcribe(duration=3)
            text_lower = text.lower()
            
            # Look for wake-word phonetic matches (loosened to capture transcription variations)
            if any(word in text_lower for word in ["friday", "frida", "fri", "frai", "friy", "fliday", "फ्राइडे"]):
                logger.info(f"Voice Wake Trigger activated by query: '{text}'")
                
                # Signal dashboard state transitions
                broadcast_event('status_update', {'status': 'listening', 'message': 'Listening...'})
                play_activation_beep()
                
                # Capture the command
                logger.info("Local listening mode active. Recording instruction...")
                command = listener.record_and_transcribe(duration=5)
                
                if command and len(command.strip()) > 1:
                    logger.info(f"Local instruction captured: '{command}'")
                    broadcast_event('user_transcription', {'text': command})
                    broadcast_event('status_update', {'status': 'processing', 'message': 'Analyzing instruction...'})
                    
                    # Dispatch to agent orchestrator
                    reply = agent.send_message_to_agent(local_chat, command)
                    logger.info(f"F.R.I.D.A.Y. reply: '{reply}'")
                    
                    # Broadcast reply text (no base64 audio to web client to prevent dual play echo on laptop)
                    broadcast_event('agent_reply', {'text': reply})
                    
                    # Speak response locally out of laptop audio jack
                    is_friday_speaking = True
                    speaker.speak(reply, background=False)  # run synchronously so we block until speaking ends
                    is_friday_speaking = False
                else:
                    logger.info("Local listening timed out. Resuming standby...")
                
                play_deactivation_beep()
                broadcast_event('status_update', {'status': 'ready', 'message': 'F.R.I.D.A.Y. is ready.'})
                
        except Exception as e:
            logger.error(f"Continuous wake word exception: {e}")
            is_friday_speaking = False
            time.sleep(1)

@app.on_event("startup")
async def startup_event():
    """Initializes the background wake word thread when FastAPI mounts."""
    global main_loop
    main_loop = asyncio.get_running_loop()
    
    t = threading.Thread(target=local_wake_word_thread, daemon=True)
    t.start()

@app.get("/status")
def get_status():
    """Returns basic system status and the list of registered launcher apps."""
    return {
        "status": "online",
        "audio_input_available": listener.sd_available,
        "volume": win_core.get_volume(),
        "registered_apps": win_core.load_registry()
    }

@sio.event
async def connect(sid, environ):
    logger.info(f"Client connected: {sid}")
    chat = agent.create_chat_session()
    if chat:
        await sio.save_session(sid, {'chat': chat})
        await sio.emit('status_update', {'status': 'ready', 'message': 'F.R.I.D.A.Y. Core is active, Sir.'}, to=sid)
        logger.info(f"Stateful Gemini chat session registered for client: {sid}")
    else:
        await sio.emit('status_update', {'status': 'offline', 'message': 'Gemini Client failed to initialize. Check GEMINI_API_KEY.'}, to=sid)
        logger.error(f"Failed to allocate Gemini chat session for client: {sid}")

@sio.event
async def disconnect(sid):
    logger.info(f"Client disconnected: {sid}")

@sio.event
async def text_command(sid, data):
    """Processes a text query sent from the dashboard."""
    text = data.get('text', '').strip()
    if not text:
        return
        
    logger.info(f"Received text command: '{text}'")
    session = await sio.get_session(sid)
    chat = session.get('chat')
    
    if not chat:
        await sio.emit('agent_reply', {'text': "Sorry sir, my brain core is offline.", 'error': True}, to=sid)
        return
        
    await sio.emit('status_update', {'status': 'processing', 'message': 'Processing instruction...'}, to=sid)
    
    loop = asyncio.get_event_loop()
    reply = await loop.run_in_executor(None, agent.send_message_to_agent, chat, text)
    
    # We do NOT run speaker.speak(reply) locally here.
    # The client browser plays it via the audio_base64 stream, preventing duplicate play.
    
    # Build base64 representation of voice reply for web/remote device speaker
    audio_base64 = ""
    try:
        mp3_path = await speaker.synthesize_text(reply)
        if mp3_path and os.path.exists(mp3_path):
            with open(mp3_path, "rb") as f:
                audio_base64 = base64.b64encode(f.read()).decode('utf-8')
            try:
                os.remove(mp3_path)
            except Exception:
                pass
    except Exception as e:
        logger.error(f"Failed to generate client voice stream: {e}")
        
    await sio.emit('status_update', {'status': 'ready', 'message': 'F.R.I.D.A.Y. is ready.'}, to=sid)
    await sio.emit('agent_reply', {'text': reply, 'audio': audio_base64}, to=sid)
    asyncio.create_task(pause_mic_during_web_playback(len(reply)))

@sio.event
async def audio_command(sid, data):
    """Processes raw voice audio recordings streamed from the dashboard."""
    audio_bytes = data.get('audio')
    if not audio_bytes:
        logger.error("Empty audio block received.")
        await sio.emit('status_update', {'status': 'error', 'message': 'Empty audio stream received.'}, to=sid)
        return
        
    logger.info(f"Processing streamed audio block ({len(audio_bytes)} bytes)...")
    await sio.emit('status_update', {'status': 'transcribing', 'message': 'Transcribing voice input...'}, to=sid)
    
    loop = asyncio.get_event_loop()
    transcription = await loop.run_in_executor(None, listener.transcribe_bytes, audio_bytes)
    
    if not transcription or transcription.startswith("Error"):
        logger.error(f"Failed to transcribe: {transcription}")
        await sio.emit('status_update', {'status': 'error', 'message': 'Vocal interpretation failed.'}, to=sid)
        return
        
    logger.info(f"Voice query parsed: '{transcription}'")
    await sio.emit('user_transcription', {'text': transcription}, to=sid)
    
    await sio.emit('status_update', {'status': 'processing', 'message': 'Consulting AI systems...'}, to=sid)
    
    session = await sio.get_session(sid)
    chat = session.get('chat')
    
    if not chat:
        await sio.emit('agent_reply', {'text': "Sorry sir, my brain core is offline.", 'error': True}, to=sid)
        return
        
    reply = await loop.run_in_executor(None, agent.send_message_to_agent, chat, transcription)
    
    # We do NOT run speaker.speak(reply) locally here.
    # The client browser plays it via the audio_base64 stream, preventing duplicate play.
    
    # Build voice reply for web/remote browser playback
    audio_base64 = ""
    try:
        mp3_path = await speaker.synthesize_text(reply)
        if mp3_path and os.path.exists(mp3_path):
            with open(mp3_path, "rb") as f:
                audio_base64 = base64.b64encode(f.read()).decode('utf-8')
            try:
                os.remove(mp3_path)
            except Exception:
                pass
    except Exception as e:
        logger.error(f"Failed to generate client voice stream: {e}")
        
    await sio.emit('status_update', {'status': 'ready', 'message': 'F.R.I.D.A.Y. is ready.'}, to=sid)
    await sio.emit('agent_reply', {'text': reply, 'audio': audio_base64}, to=sid)
    asyncio.create_task(pause_mic_during_web_playback(len(reply)))

@sio.event
async def set_volume(sid, data):
    """Direct manual slider volume update event."""
    level = data.get('level')
    if level is not None:
        win_core.set_volume(int(level))
        await sio.emit('volume_update', {'level': int(level)})

@sio.event
async def launch_app(sid, data):
    """Direct application boot event."""
    app_key = data.get('app_key')
    if app_key:
        result = win_core.launch_app(app_key)
        logger.info(f"Direct App Launch: {result}")

async def pause_mic_during_web_playback(text_length: int):
    """Pauses local mic recording while the web browser is playing back Friday's audio reply."""
    global is_friday_speaking
    is_friday_speaking = True
    est_duration = max(2.0, min(15.0, text_length * 0.08))
    await asyncio.sleep(est_duration)
    is_friday_speaking = False

async def telemetry_emitter_loop():
    """Background loop broadcasting host hardware telemetry (CPU, RAM, Swap) every 2.5 seconds."""
    import psutil
    logger.info("Starting hardware telemetry broadcaster...")
    while True:
        try:
            cpu = psutil.cpu_percent(interval=None)
            ram = psutil.virtual_memory().percent
            swap = psutil.swap_memory().percent if hasattr(psutil, "swap_memory") else 15.0
            disk = psutil.disk_usage('C:\\').percent if os.path.exists('C:\\') else 40.0
            
            # Broadcast to all connected socket clients
            broadcast_event('system_telemetry', {
                'cpu': cpu,
                'ram': ram,
                'swap': swap,
                'disk': disk
            })
        except Exception as e:
            logger.error(f"Error in telemetry broadcast: {e}")
        await asyncio.sleep(2.5)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(socket_app, host="0.0.0.0", port=8000)
