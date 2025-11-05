"""
Local Text-to-Speech using pyttsx3
Generates audio from text without cloud APIs
"""
import pyttsx3
import logging
import os
from typing import Optional

logger = logging.getLogger(__name__)


class LocalTTS:
    """Local text-to-speech using pyttsx3"""
    
    def __init__(self, rate: int = 140, volume: float = 0.9):
        """
        Initialize TTS engine
        Args:
            rate: Speech rate (words per minute) - slower for reflection
            volume: Volume level (0.0 to 1.0)
        """
        self.rate = rate
        self.volume = volume
        self.engine = None
        self._initialize_engine()
    
    def _initialize_engine(self):
        """Initialize pyttsx3 engine"""
        try:
            logger.info("Initializing pyttsx3 TTS engine")
            self.engine = pyttsx3.init()
            self.engine.setProperty('rate', self.rate)
            self.engine.setProperty('volume', self.volume)
            logger.info("✅ TTS engine initialized successfully")
        except Exception as e:
            logger.error(f"❌ Failed to initialize TTS engine: {e}")
            self.engine = None
    
    def speak_text(self, text: str):
        """
        Speak text immediately (blocking)
        
        Args:
            text: Text to speak
        """
        if not self.engine:
            logger.error("TTS engine not initialized")
            return
        
        try:
            self.engine.say(text)
            self.engine.runAndWait()
        except Exception as e:
            logger.error(f"Error speaking text: {e}")
    
    def save_to_file(self, text: str, output_path: str) -> bool:
        """
        Save speech to audio file
        
        Args:
            text: Text to convert to speech
            output_path: Path to save audio file (.mp3 or .wav)
            
        Returns:
            True if successful, False otherwise
        """
        if not self.engine:
            logger.error("TTS engine not initialized")
            return False
        
        try:
            # Ensure directory exists
            os.makedirs(os.path.dirname(output_path), exist_ok=True)
            
            # Save to file
            self.engine.save_to_file(text, output_path)
            self.engine.runAndWait()
            
            logger.info(f"✅ Audio saved to: {output_path}")
            return True
            
        except Exception as e:
            logger.error(f"Error saving audio: {e}")
            return False
    
    def set_reflection_mode(self, enabled: bool = True):
        """
        Adjust TTS settings for reflection mode (slower, calmer)
        
        Args:
            enabled: If True, use slower speech for reflection
        """
        if not self.engine:
            return
        
        if enabled:
            # Slower, more thoughtful pace for reflection
            self.engine.setProperty('rate', 120)
        else:
            # Normal pace for regular chat
            self.engine.setProperty('rate', self.rate)
    
    def get_available_voices(self) -> list:
        """Get list of available TTS voices"""
        if not self.engine:
            return []
        
        try:
            voices = self.engine.getProperty('voices')
            return [{"id": v.id, "name": v.name, "languages": v.languages} for v in voices]
        except Exception as e:
            logger.error(f"Error getting voices: {e}")
            return []
    
    def set_voice(self, voice_id: str):
        """Set TTS voice by ID"""
        if not self.engine:
            return
        
        try:
            self.engine.setProperty('voice', voice_id)
        except Exception as e:
            logger.error(f"Error setting voice: {e}")


# Global instance (singleton pattern)
_tts_engine = None


def get_tts_engine() -> LocalTTS:
    """Get or create TTS engine singleton"""
    global _tts_engine
    if _tts_engine is None:
        _tts_engine = LocalTTS()
    return _tts_engine
