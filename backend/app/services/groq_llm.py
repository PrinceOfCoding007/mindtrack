"""
Groq API LLM Client
Alternative to local Ollama - uses Groq's cloud API for faster inference
"""
import logging
from typing import List, Dict, Optional
from groq import Groq

logger = logging.getLogger(__name__)


class GroqLLM:
    """Groq API client for LLM inference"""
    
    def __init__(self, api_key: str, model: str = "llama-3.1-70b-versatile"):
        """
        Initialize Groq client
        Args:
            api_key: Groq API key
            model: Model name (llama-3.1-70b-versatile, mixtral-8x7b, etc.)
        """
        self.client = Groq(api_key=api_key)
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
        """Check if Groq API is accessible"""
        try:
            # Simple test call
            self.client.chat.completions.create(
                messages=[{"role": "user", "content": "test"}],
                model=self.model,
                max_tokens=5
            )
            return True
        except Exception as e:
            logger.error(f"Cannot connect to Groq API: {e}")
            return False
    
    def generate_response(
        self, 
        user_message: str, 
        conversation_history: Optional[List[Dict]] = None,
        context: Optional[Dict] = None
    ) -> str:
        """
        Generate AI response using Groq
        
        Args:
            user_message: Current user message
            conversation_history: List of previous messages [{"role": "user/assistant", "content": "..."}]
            context: Additional context (emotion, language, etc.)
            
        Returns:
            AI-generated response text
        """
        try:
            # Build messages with context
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
            
            # Call Groq API
            response = self.client.chat.completions.create(
                messages=messages,
                model=self.model,
                temperature=0.7,
                max_tokens=500
            )
            
            return response.choices[0].message.content or "I'm here to listen..."
                
        except Exception as e:
            logger.error(f"Error generating response with Groq: {e}")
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
            response = self.client.chat.completions.create(
                messages=[
                    {"role": "system", "content": "You are a mindfulness guide creating brief, meaningful reflections."},
                    {"role": "user", "content": reflection_prompt}
                ],
                model=self.model,
                temperature=0.8,
                max_tokens=150
            )
            
            reflection = response.choices[0].message.content.strip()
            return reflection if reflection else self._get_fallback_reflection(emotion)
            
        except Exception as e:
            logger.error(f"Error generating reflection with Groq: {e}")
            return self._get_fallback_reflection(emotion)
    
    def _get_fallback_reflection(self, emotion: str) -> str:
        """Fallback reflections if API fails"""
        reflections = {
            "sadness": "Like clouds passing through the sky, this feeling will pass. You are not alone in this moment.",
            "stress": "Take a deep breath. In this moment, you are safe. One step at a time, one breath at a time.",
            "anxiety": "Your feelings are valid. Ground yourself in this moment. You have overcome challenges before.",
            "fear": "Courage isn't the absence of fear, but moving forward despite it. You are stronger than you know.",
            "anger": "This intensity will pass. Take a moment to breathe and feel. Your feelings matter."
        }
        return reflections.get(emotion, "Be gentle with yourself. This moment is temporary. You are doing your best.")


# Global instance (singleton pattern)
_groq_llm = None


def get_groq_llm(api_key: str, model: str = "llama-3.1-70b-versatile") -> GroqLLM:
    """Get or create Groq LLM singleton"""
    global _groq_llm
    if _groq_llm is None:
        _groq_llm = GroqLLM(api_key=api_key, model=model)
    return _groq_llm
