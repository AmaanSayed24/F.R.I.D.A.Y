import os
import io
import logging
import tempfile
import numpy as np
import soundfile as sf

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("listener")

# Attempt to import sounddevice, but fail gracefully if no microphone/audio interface exists
try:
    import sounddevice as sd
    sd_available = True
except Exception as e:
    logger.warning(f"sounddevice is not available. Local mic recording will be disabled: {e}")
    sd_available = False

# Whisper model initialization properties
MODEL_SIZE = "base"
_whisper_model = None

def get_whisper_model():
    """Lazy loader for Faster-Whisper to speed up server start times."""
    global _whisper_model
    if _whisper_model is None:
        try:
            from faster_whisper import WhisperModel
            logger.info(f"Initializing Faster-Whisper model '{MODEL_SIZE}' on CPU (int8)...")
            # Run model on CPU with 8-bit integer quantization for speed and low RAM usage
            _whisper_model = WhisperModel(MODEL_SIZE, device="cpu", compute_type="int8")
            logger.info("Whisper model loaded successfully.")
        except Exception as e:
            logger.error(f"Failed to load Whisper model: {e}")
            raise e
    return _whisper_model

def transcribe_file(file_path: str) -> str:
    """Transcribes an audio file on disk and returns the text."""
    if not os.path.exists(file_path):
        logger.error(f"Audio file not found: {file_path}")
        return ""
    try:
        model = get_whisper_model()
        segments, info = model.transcribe(file_path, beam_size=5)
        text = "".join(segment.text for segment in segments)
        logger.info(f"Transcribed '{file_path}': '{text}' (Lang: {info.language}, Prob: {info.language_probability:.2f})")
        return text.strip()
    except Exception as e:
        logger.error(f"Transcription error: {e}")
        return f"Error transcribing audio: {e}"

def transcribe_bytes(audio_bytes: bytes) -> str:
    """
    Transcribes audio bytes (e.g. WAV or WebM/OGG format sent from web browsers).
    Decodes audio using soundfile and transcribes using faster-whisper.
    """
    try:
        # Decode audio bytes into numpy array
        audio_file = io.BytesIO(audio_bytes)
        data, samplerate = sf.read(audio_file)
        
        # Whisper expects mono float32 audio at 16kHz
        # Convert to mono if stereo
        if len(data.shape) > 1:
            data = np.mean(data, axis=1)
            
        # Resample to 16000 Hz if necessary
        if samplerate != 16000:
            # Simple linear resampling using numpy
            duration = len(data) / samplerate
            num_samples = int(duration * 16000)
            data = np.interp(
                np.linspace(0, len(data), num_samples, endpoint=False),
                np.arange(len(data)),
                data
            )
            
        # Convert to float32 if not already
        data = data.astype(np.float32)
        
        # Whisper model transcribe accepts numpy arrays directly
        model = get_whisper_model()
        segments, info = model.transcribe(data, beam_size=5)
        text = "".join(segment.text for segment in segments)
        logger.info(f"Transcribed bytes buffer: '{text}' (Lang: {info.language}, Prob: {info.language_probability:.2f})")
        return text.strip()
    except Exception as e:
        logger.error(f"Failed to transcribe audio bytes: {e}")
        return f"Error transcribing audio buffer: {e}"

def record_and_transcribe(duration: int = 5, sample_rate: int = 16000) -> str:
    """Records audio from the local microphone and transcribes it."""
    if not sd_available:
        logger.error("Microphone recording is unavailable (sounddevice failed to load).")
        return "Microphone recording is unavailable on this server."
        
    try:
        logger.info(f"Recording microphone for {duration} seconds...")
        # Record audio
        recording = sd.rec(int(duration * sample_rate), samplerate=sample_rate, channels=1, dtype='float32')
        sd.wait() # Wait until recording is finished
        logger.info("Recording finished. Transcribing...")
        
        # Transcribe directly from numpy array
        model = get_whisper_model()
        segments, info = model.transcribe(recording.flatten(), beam_size=5)
        text = "".join(segment.text for segment in segments)
        logger.info(f"Mic transcription: '{text}' (Lang: {info.language})")
        return text.strip()
    except Exception as e:
        logger.error(f"Error in record_and_transcribe: {e}")
        return f"Error recording microphone: {e}"

if __name__ == "__main__":
    # Test listener
    print("Testing listener module...")
    print("Loading whisper...")
    try:
        model = get_whisper_model()
        print("Whisper load test successful.")
        # If microphone is available, test recording 2 seconds of silence/speech
        if sd_available:
            print("Microphone found. Recording 2 seconds self-test...")
            res = record_and_transcribe(duration=2)
            print(f"Self-test transcription: {res}")
    except Exception as e:
        print(f"Self-test failed: {e}")
