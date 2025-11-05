"""
Reflection Mode Engine
Orchestrates when to trigger reflection mode with music and thoughtful pacing
CRITICAL: Music plays ONLY during reflection mode, never during normal chat
"""
import logging
from typing import Dict, Optional, Tuple
from langdetect import detect, LangDetectException

from ..core.settings import settings

logger = logging.getLogger(__name__)


class ReflectionEngine:
    """
    Orchestrates reflection mode triggers and music playback
    
    Reflection mode triggers ONLY when:
    1. High-intensity negative emotion detected (sadness, stress, anxiety, fear)
    2. User explicitly asks for motivation/advice/poem/quote
    3. User clicks "Mindful Moment" button
    
    Music behavior:
    - Fade in piano at start of reflection
    - Play during TTS message delivery (slow typewriter effect)
    - Fade out when message complete
    - NEVER loop or continue after reflection ends
    """
    
    def __init__(self):
        self.reflection_emotions = settings.REFLECTION_EMOTIONS
        self.reflection_keywords = settings.REFLECTION_KEYWORDS
        self.emotion_threshold = 0.6  # Minimum confidence to trigger reflection
    
    def should_trigger_reflection(
        self, 
        user_message: str,
        detected_emotion: Optional[str] = None,
        emotion_confidence: Optional[float] = None,
        manual_trigger: bool = False
    ) -> Tuple[bool, str]:
        """
        Determine if reflection mode should be triggered
        
        Args:
            user_message: User's message text
            detected_emotion: Detected emotion label
            emotion_confidence: Confidence score (0-1)
            manual_trigger: If True, user clicked "Mindful Moment" button
            
        Returns:
            Tuple of (should_trigger: bool, reason: str)
        """
        # 1. Manual trigger (Mindful Moment button)
        if manual_trigger:
            logger.info("✨ Reflection triggered: Manual request")
            return True, "manual_request"
        
        # 2. Check for explicit reflection keywords
        message_lower = user_message.lower()
        for keyword in self.reflection_keywords:
            if keyword in message_lower:
                logger.info(f"✨ Reflection triggered: Keyword '{keyword}' detected")
                return True, f"keyword_{keyword}"
        
        # 3. Check emotional state
        if detected_emotion and emotion_confidence:
            if detected_emotion in self.reflection_emotions:
                if emotion_confidence >= self.emotion_threshold:
                    logger.info(f"✨ Reflection triggered: Emotion '{detected_emotion}' ({emotion_confidence:.2f})")
                    return True, f"emotion_{detected_emotion}"
        
        # No reflection needed
        return False, "none"
    
    def detect_language(self, text: str) -> str:
        """
        Detect language of text
        
        Args:
            text: Input text
            
        Returns:
            Language code (en, hi, pa, or 'unknown')
        """
        try:
            if not text or len(text.strip()) < 3:
                return "en"
            
            lang = detect(text)
            
            # Map to supported languages
            if lang in ['en']:
                return 'en'
            elif lang in ['hi']:
                return 'hi'
            elif lang in ['pa']:
                return 'pa'
            else:
                # Default to English for unsupported languages
                return 'en'
                
        except LangDetectException as e:
            logger.warning(f"Language detection failed: {e}")
            return "en"
    
    def prepare_reflection_response(
        self, 
        reflection_text: str,
        audio_path: Optional[str] = None
    ) -> Dict:
        """
        Prepare reflection mode response payload
        
        Args:
            reflection_text: The reflection content (quote/poem/advice)
            audio_path: Path to TTS audio file if generated
            
        Returns:
            Dictionary with reflection mode instructions for frontend
        """
        return {
            "is_reflection": True,
            "content": reflection_text,
            "audio_path": audio_path,
            "music_config": {
                "should_play_music": True,  # ✅ TRIGGER MUSIC
                "music_file": "piano.mp3",  # Frontend will use this
                "fade_in_duration": 2000,   # 2 seconds fade in
                "fade_out_duration": 3000,  # 3 seconds fade out
                "start_music_before_text": True,  # Start music, then show text
            },
            "ui_config": {
                "show_breathing_animation": True,
                "typewriter_speed": 50,  # Slower typing for reflection
                "show_buttons_after_complete": True,
                "available_buttons": [
                    "stay_calm",      # 🧘 Stay (keeps overlay open, no music)
                    "continue_chat",  # 💬 Continue chat (closes overlay)
                    "save_journal",   # 📝 Save to journal
                    "replay"          # 🔁 Replay (plays music + TTS again)
                ]
            }
        }
    
    def prepare_normal_response(self, message_text: str, audio_path: Optional[str] = None) -> Dict:
        """
        Prepare normal chat response (NO MUSIC)
        
        Args:
            message_text: AI response text
            audio_path: Optional TTS audio path
            
        Returns:
            Dictionary with normal chat response
        """
        return {
            "is_reflection": False,
            "content": message_text,
            "audio_path": audio_path,
            "music_config": {
                "should_play_music": False,  # ❌ NO MUSIC for normal chat
            },
            "ui_config": {
                "show_breathing_animation": False,
                "typewriter_speed": 30,  # Normal typing speed
            }
        }
    
    def validate_music_state(self, response: Dict) -> bool:
        """
        Validate that music state is correct
        
        CRITICAL CHECK: Ensures music ONLY plays during reflection mode
        
        Args:
            response: Response dictionary
            
        Returns:
            True if valid, False if music rules violated
        """
        is_reflection = response.get("is_reflection", False)
        should_play_music = response.get("music_config", {}).get("should_play_music", False)
        
        # RULE: Music must ONLY play if is_reflection=True
        if should_play_music and not is_reflection:
            logger.error("❌ CRITICAL: Music enabled for non-reflection response! Blocking music.")
            response["music_config"]["should_play_music"] = False
            return False
        
        # RULE: Reflection mode must have music
        if is_reflection and not should_play_music:
            logger.warning("⚠️ Reflection mode without music - enabling music")
            response["music_config"]["should_play_music"] = True
        
        return True


# Global instance (singleton pattern)
_reflection_engine = None


def get_reflection_engine() -> ReflectionEngine:
    """Get or create reflection engine singleton"""
    global _reflection_engine
    if _reflection_engine is None:
        _reflection_engine = ReflectionEngine()
    return _reflection_engine
