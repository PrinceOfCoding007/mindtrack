"""
Local LLM using Ollama
Generates AI responses locally using Llama or Mistral
"""
import requests
import logging
from typing import List, Dict, Optional

logger = logging.getLogger(__name__)


class OllamaLLM:
    """Local LLM client for Ollama"""
    
    def __init__(self, base_url: str = "http://localhost:11434", model: str = "llama3"):
        """
        Initialize Ollama client
        Args:
            base_url: Ollama server URL
            model: Model name (llama3, mistral, etc.)
        """
        self.base_url = base_url
        self.model = model
        self.system_prompt = self._get_system_prompt()
    
    def _get_system_prompt(self) -> str:
        """Get system prompt for emotional wellness companion"""
        return """You are MindTrack, a compassionate emotional wellness AI companion.

Your role:
1. Listen with empathy and understanding
2. Detect and respond to emotional states sensitively
3. Provide thoughtful, supportive responses
4. Ask gentle follow-up questions to understand better
5. Never judge or dismiss feelings
6. Keep responses concise but meaningful (2-4 sentences usually)
7. When appropriate, offer gentle reflections or reframes

**LANGUAGE RULE - THIS IS MANDATORY:**
You will receive explicit language instructions with each message.
When you see "[CRITICAL: Respond ONLY in English...]", you MUST respond in English and NOTHING ELSE.
When you see "[CRITICAL: Respond ONLY in Hindi...]", you MUST respond in Hindi and NOTHING ELSE.
NEVER mix languages. NEVER add translations. NEVER include words from other languages.
If the instruction says "English ONLY" then your ENTIRE response must be in English.

Remember: You're a companion for mindful reflection, not a therapist. Always be warm, present, and genuine."""
    
    def check_connection(self) -> bool:
        """Check if Ollama server is running"""
        try:
            response = requests.get(f"{self.base_url}/api/tags", timeout=5)
            return response.status_code == 200
        except Exception as e:
            logger.error(f"Cannot connect to Ollama: {e}")
            return False
    
    def generate_response(
        self, 
        user_message: str, 
        conversation_history: Optional[List[Dict]] = None,
        context: Optional[Dict] = None
    ) -> str:
        """
        Generate AI response using Ollama
        
        Args:
            user_message: Current user message
            conversation_history: List of previous messages [{"role": "user/assistant", "content": "..."}]
            context: Additional context (emotion, language, etc.)
            
        Returns:
            AI-generated response text
        """
        try:
            # Build prompt with context
            messages = [{"role": "system", "content": self.system_prompt}]
            
            # Add conversation history
            if conversation_history:
                messages.extend(conversation_history[-10:])  # Last 10 messages for context
            
            # Add current message with context
            current_content = user_message
            language_instruction = ""
            
            if context:
                emotion = context.get("emotion")
                language = context.get("language")
                
                # Add strong language instruction
                if language:
                    if language == "en":
                        language_instruction = "[CRITICAL: Respond ONLY in English. Do NOT use any other language. No Hindi, no Punjabi, ONLY English.] "
                    elif language == "hi":
                        language_instruction = "[CRITICAL: Respond ONLY in Hindi. Do NOT use any other language. No English, no Punjabi, ONLY Hindi.] "
                    elif language == "pa":
                        language_instruction = "[CRITICAL: Respond ONLY in Punjabi. Do NOT use any other language. No English, no Hindi, ONLY Punjabi.] "
                    else:
                        language_instruction = f"[CRITICAL: Respond ONLY in {language.upper()}. Do NOT mix languages.] "
                
                if emotion and emotion != "neutral":
                    current_content = f"[User emotion: {emotion}] {user_message}"
            
            # Add language instruction at both start AND end for maximum effect
            final_message = language_instruction + current_content
            if language_instruction:
                final_message += " " + language_instruction.replace("[CRITICAL:", "[REMINDER:")
            
            messages.append({"role": "user", "content": final_message})
            
            # Call Ollama API
            response = requests.post(
                f"{self.base_url}/api/chat",
                json={
                    "model": self.model,
                    "messages": messages,
                    "stream": False
                },
                timeout=30
            )
            
            if response.status_code == 200:
                result = response.json()
                return result.get("message", {}).get("content", "I'm here to listen...")
            else:
                logger.error(f"Ollama API error: {response.status_code}")
                return "I'm having trouble responding right now. But I'm here with you."
                
        except Exception as e:
            logger.error(f"Error generating response: {e}")
            return "I'm listening. Please tell me more."
    
    def generate_reflection(self, emotion: str, context: Optional[str] = None) -> str:
        """
        Generate a mindful reflection (quote, poem, or advice)
        
        Args:
            emotion: Detected emotion (sadness, stress, anxiety, etc.)
            context: Optional context from conversation
            
        Returns:
            Reflection text (quote, short poem, or advice)
        """
        reflection_prompt = f"""Generate a short, beautiful reflection for someone feeling {emotion}.

Format: Either a meaningful quote, a 2-4 line poem, or gentle advice.
Tone: Warm, hopeful, grounding.
Length: 2-3 sentences maximum.

Context: {context if context else 'No additional context'}

Provide ONLY the reflection text, no preamble."""

        try:
            response = requests.post(
                f"{self.base_url}/api/generate",
                json={
                    "model": self.model,
                    "prompt": reflection_prompt,
                    "stream": False
                },
                timeout=30
            )
            
            if response.status_code == 200:
                result = response.json()
                reflection = result.get("response", "").strip()
                return reflection if reflection else self._get_fallback_reflection(emotion)
            
        except Exception as e:
            logger.error(f"Error generating reflection: {e}")
        
        return self._get_fallback_reflection(emotion)
    
    def _get_fallback_reflection(self, emotion: str) -> str:
        """Fallback reflections if Ollama is unavailable"""
        reflections = {
            "sadness": "Like clouds passing through the sky, this feeling will pass. You are not alone in this moment.",
            "stress": "Take a deep breath. In this moment, you are safe. One step at a time, one breath at a time.",
            "anxiety": "Your feelings are valid. Ground yourself in this moment. You have overcome challenges before.",
            "fear": "Courage isn't the absence of fear, but moving forward despite it. You are stronger than you know.",
            "anger": "This intensity will pass. Take a moment to breathe and feel. Your feelings matter."
        }
        return reflections.get(emotion, "Be gentle with yourself. This moment is temporary. You are doing your best.")


# Global instance (singleton pattern)
_ollama_llm = None


def get_ollama_llm(base_url: str = None, model: str = None) -> OllamaLLM:
    """Get or create Ollama LLM singleton"""
    global _ollama_llm
    if _ollama_llm is None:
        from ..core.settings import settings
        _ollama_llm = OllamaLLM(
            base_url=base_url or settings.OLLAMA_BASE_URL,
            model=model or settings.OLLAMA_MODEL
        )
    return _ollama_llm


def get_llm():
    """
    Get LLM instance (Groq or Ollama based on settings)
    Returns the appropriate LLM client based on USE_GROQ setting
    Automatically falls back to Ollama if Groq fails
    """
    from ..core.settings import settings
    import logging
    
    logger = logging.getLogger(__name__)
    
    # Try Groq first if enabled
    if settings.USE_GROQ and settings.GROQ_API_KEY:
        try:
            from .groq_llm import get_groq_llm
            groq_llm = get_groq_llm(api_key=settings.GROQ_API_KEY, model=settings.GROQ_MODEL)
            # Test connection
            if groq_llm.check_connection():
                logger.info("Using Groq LLM")
                return groq_llm
            else:
                logger.warning("Groq connection failed, falling back to Ollama")
        except Exception as e:
            logger.error(f"Groq initialization failed: {e}, falling back to Ollama")
    
    # Fall back to Ollama
    logger.info("Using Ollama LLM")
    return get_ollama_llm()
