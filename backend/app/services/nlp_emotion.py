"""
Local emotion detection using HuggingFace transformers
Detects emotions from text: joy, sadness, anger, fear, surprise, love
"""
from transformers import pipeline
from typing import Dict, Optional
import logging

logger = logging.getLogger(__name__)


class EmotionDetector:
    """Local emotion classifier using HuggingFace model"""
    
    def __init__(self, model_name: str = "bhadresh-savani/distilbert-base-uncased-emotion"):
        """
        Initialize emotion detection pipeline
        Args:
            model_name: HuggingFace model identifier
        """
        self.model_name = model_name
        self.classifier = None
        self._load_model()
    
    def _load_model(self):
        """Load the emotion classification model (lazy loading)"""
        try:
            logger.info(f"Loading emotion model: {self.model_name}")
            self.classifier = pipeline(
                "text-classification",
                model=self.model_name,
                top_k=None  # Return all emotion scores
            )
            logger.info("✅ Emotion model loaded successfully")
        except Exception as e:
            logger.error(f"❌ Failed to load emotion model: {e}")
            self.classifier = None
    
    def detect_emotion(self, text: str) -> Dict[str, any]:
        """
        Detect emotion from text
        
        Args:
            text: Input text to analyze
            
        Returns:
            Dictionary with detected emotion and confidence score
            Example: {"emotion": "sadness", "confidence": 0.89, "all_scores": [...]}
        """
        if not self.classifier:
            logger.warning("Emotion classifier not loaded, returning neutral")
            return {"emotion": "neutral", "confidence": 0.0, "all_scores": []}
        
        if not text or len(text.strip()) < 3:
            return {"emotion": "neutral", "confidence": 0.0, "all_scores": []}
        
        try:
            # Get predictions
            results = self.classifier(text[:512])  # Limit to 512 chars
            
            if results and len(results) > 0:
                # Sort by score to get top emotion
                sorted_results = sorted(results[0], key=lambda x: x['score'], reverse=True)
                top_emotion = sorted_results[0]
                
                return {
                    "emotion": top_emotion['label'],
                    "confidence": top_emotion['score'],
                    "all_scores": sorted_results
                }
            
        except Exception as e:
            logger.error(f"Error detecting emotion: {e}")
        
        return {"emotion": "neutral", "confidence": 0.0, "all_scores": []}
    
    def requires_reflection(self, emotion: str, confidence: float, threshold: float = 0.6) -> bool:
        """
        Check if emotion should trigger reflection mode
        
        Args:
            emotion: Detected emotion label
            confidence: Confidence score (0-1)
            threshold: Minimum confidence to trigger reflection
            
        Returns:
            Boolean indicating if reflection mode should be triggered
        """
        reflection_emotions = ["sadness", "fear", "anger"]
        return emotion in reflection_emotions and confidence >= threshold


# Global instance (singleton pattern)
_emotion_detector = None


def get_emotion_detector() -> EmotionDetector:
    """Get or create emotion detector singleton"""
    global _emotion_detector
    if _emotion_detector is None:
        _emotion_detector = EmotionDetector()
    return _emotion_detector
