"""
Local Speech-to-Text using OpenAI Whisper
Converts audio to text locally without cloud API
"""
import whisper
import logging
import tempfile
import base64
from typing import Optional

logger = logging.getLogger(__name__)


class WhisperSTT:
    """Local speech-to-text using Whisper model"""
    
    def __init__(self, model_size: str = "tiny"):
        """
        Initialize Whisper STT
        Args:
            model_size: Model size (tiny, base, small, medium, large)
                       tiny = fastest, least accurate
                       large = slowest, most accurate
        """
        self.model_size = model_size
        self.model = None
        self._load_model()
    
    def _load_model(self):
        """Load Whisper model (lazy loading)"""
        try:
            logger.info(f"Loading Whisper model: {self.model_size}")
            self.model = whisper.load_model(self.model_size)
            logger.info("✅ Whisper model loaded successfully")
        except Exception as e:
            logger.error(f"❌ Failed to load Whisper model: {e}")
            self.model = None
    
    def transcribe_audio(self, audio_path: str, language: Optional[str] = None) -> dict:
        """
        Transcribe audio file to text
        
        Args:
            audio_path: Path to audio file (wav, mp3, etc.)
            language: Optional language code (en, hi, pa)
            
        Returns:
            Dictionary with transcription and detected language
            Example: {"text": "Hello world", "language": "en"}
        """
        if not self.model:
            logger.error("Whisper model not loaded")
            return {"text": "", "language": "en", "error": "Model not loaded"}
        
        try:
            # Transcribe with optional language hint
            options = {}
            if language:
                options["language"] = language
            
            result = self.model.transcribe(audio_path, **options)
            
            return {
                "text": result["text"].strip(),
                "language": result.get("language", "en")
            }
            
        except Exception as e:
            logger.error(f"Error transcribing audio: {e}")
            return {"text": "", "language": "en", "error": str(e)}
    
    def transcribe_base64_audio(self, audio_base64: str, language: Optional[str] = None) -> dict:
        """
        Transcribe base64-encoded audio
        
        Args:
            audio_base64: Base64 encoded audio data
            language: Optional language code
            
        Returns:
            Transcription result dictionary
        """
        try:
            # Decode base64 to bytes
            audio_bytes = base64.b64decode(audio_base64)
            
            # Save to temporary file
            with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as temp_audio:
                temp_audio.write(audio_bytes)
                temp_path = temp_audio.name
            
            # Transcribe
            result = self.transcribe_audio(temp_path, language)
            
            # Clean up temp file
            import os
            os.unlink(temp_path)
            
            return result
            
        except Exception as e:
            logger.error(f"Error processing base64 audio: {e}")
            return {"text": "", "language": "en", "error": str(e)}


# Global instance (singleton pattern)
_whisper_stt = None


def get_whisper_stt() -> WhisperSTT:
    """Get or create Whisper STT singleton"""
    global _whisper_stt
    if _whisper_stt is None:
        _whisper_stt = WhisperSTT()
    return _whisper_stt
