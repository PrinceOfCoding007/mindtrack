"""
Chat API endpoints
Handle text and voice messages, AI responses, and reflection mode
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import logging
import re

from ..db.session import get_db
from ..db import models
from ..schemas.chat import MessageCreate, MessageResponse, ChatResponse, ReflectionRequest
from ..services.nlp_emotion import get_emotion_detector
from ..services.stt_whisper import get_whisper_stt
from ..services.tts_local import get_tts_engine
from ..services.ollama_llm import get_llm
from ..services.reflection_engine import get_reflection_engine

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/chat", tags=["Chat"])


def clean_language_response(text: str, target_language: str = "en") -> str:
    """
    Remove unwanted language text from AI response
    Ensures response is ONLY in the target language
    
    Args:
        text: AI response text
        target_language: Target language code (en, hi, pa)
    
    Returns:
        Cleaned text with only target language
    """
    if target_language == "en":
        # Remove Devanagari script (used by Hindi, Sanskrit, Punjabi when written in Hindi script)
        text = re.sub(r'[\u0900-\u097F]+', '', text)
        # Remove parenthetical content containing Devanagari
        text = re.sub(r'\([^)]*[\u0900-\u097F][^)]*\)', '', text)
        # Remove Gurmukhi script (Punjabi)
        text = re.sub(r'[\u0A00-\u0A7F]+', '', text)
        # Clean up extra spaces and punctuation artifacts
        text = re.sub(r'\s+', ' ', text)
        text = re.sub(r'\s+([.,!?])', r'\1', text)
        text = text.strip()
    elif target_language in ["hi", "pa"]:
        # For Hindi/Punjabi, could implement reverse filter if needed
        # For now, keep as-is since English mixing in Hindi is less of an issue
        pass
    
    return text


@router.post("/message", response_model=ChatResponse)
async def send_message(
    message_data: MessageCreate,
    db: Session = Depends(get_db)
):
    """
    Send a message and get AI response
    
    Flow:
    1. Process voice input (if provided) → transcribe to text
    2. Detect emotion and language from text
    3. Check if reflection mode should trigger
    4. Generate AI response (normal or reflection)
    5. Generate TTS audio (optional)
    6. Save messages to database
    """
    # Initialize services
    emotion_detector = get_emotion_detector()
    whisper_stt = get_whisper_stt()
    llm = get_llm()  # Uses Groq or Ollama based on settings
    reflection_engine = get_reflection_engine()
    
    # Step 1: Handle voice input if provided
    message_text = message_data.content
    detected_language = "en"
    
    if message_data.audio_data:
        logger.info("Processing voice input...")
        transcription = whisper_stt.transcribe_base64_audio(
            message_data.audio_data,
            language=current_user.preferred_language
        )
        if transcription.get("text"):
            message_text = transcription["text"]
            detected_language = transcription.get("language", "en")
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Could not transcribe audio"
            )
    
    # Step 2: Detect emotion and language
    emotion_result = emotion_detector.detect_emotion(message_text)
    detected_emotion = emotion_result["emotion"]
    emotion_confidence = emotion_result["confidence"]
    
    if not message_data.audio_data:
        detected_language = reflection_engine.detect_language(message_text)
    
    logger.info(f"Detected: emotion={detected_emotion} ({emotion_confidence:.2f}), language={detected_language}")
    
    # Step 3: Check if reflection mode should trigger
    should_reflect, trigger_reason = reflection_engine.should_trigger_reflection(
        user_message=message_text,
        detected_emotion=detected_emotion,
        emotion_confidence=emotion_confidence
    )
    
    # Step 4: Save user message (using anonymous user ID 1 for now - NO AUTH)
    # Get or create anonymous user
    anonymous_user = db.query(models.User).filter(models.User.id == 1).first()
    if not anonymous_user:
        from ..core.auth import get_password_hash
        anonymous_user = models.User(
            id=1,
            username="anonymous",
            hashed_password=get_password_hash("temp"),
            preferred_language="en"
        )
        db.add(anonymous_user)
        db.commit()
        db.refresh(anonymous_user)
    
    user_msg = models.Message(
        user_id=1,  # Anonymous user
        role="user",
        content=message_text,
        detected_emotion=detected_emotion,
        detected_language=detected_language,
        is_reflection=should_reflect
    )
    db.add(user_msg)
    db.commit()
    db.refresh(user_msg)
    
    # Step 5: Generate AI response
    try:
        if should_reflect:
            # Generate reflection (quote/poem/advice)
            reflection_text = llm.generate_reflection(
                emotion=detected_emotion,
                context=message_text
            )
            ai_response = reflection_engine.prepare_reflection_response(reflection_text)
        else:
            # Generate normal chat response
            # Get recent conversation history
            recent_messages = db.query(models.Message).filter(
                models.Message.user_id == 1  # Anonymous user
            ).order_by(models.Message.timestamp.desc()).limit(10).all()
            
            conversation_history = [
                {"role": msg.role, "content": msg.content}
                for msg in reversed(recent_messages)
            ]
            
            response_text = llm.generate_response(
                user_message=message_text,
                conversation_history=conversation_history,
                context={
                    "emotion": detected_emotion,
                    "language": detected_language
                }
            )
            # Clean the response to remove unwanted languages
            logger.info(f"Cleaning response - detected language: {detected_language}")
            logger.info(f"Before filter: {response_text[:100]}...")
            response_text = clean_language_response(response_text, detected_language)
            logger.info(f"After filter: {response_text[:100]}...")
            ai_response = reflection_engine.prepare_normal_response(response_text)
    except Exception as e:
        logger.error(f"LLM generation failed: {e}")
        # Try to reinitialize LLM with fallback
        try:
            logger.info("Attempting to reinitialize LLM with fallback...")
            llm = get_llm()  # This will fallback to Ollama if Groq fails
            response_text = llm.generate_response(
                user_message=message_text,
                conversation_history=[],
                context={"emotion": detected_emotion, "language": detected_language}
            )
            # Clean the fallback response too
            response_text = clean_language_response(response_text, detected_language)
            ai_response = reflection_engine.prepare_normal_response(response_text)
        except Exception as fallback_error:
            logger.error(f"Fallback LLM also failed: {fallback_error}")
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=f"AI service temporarily unavailable. Please ensure Groq API is configured or Ollama is running with 'phi' model. Error: {str(fallback_error)}"
            )
    
    # Validate music state (CRITICAL: ensures music only plays during reflection)
    reflection_engine.validate_music_state(ai_response)
    
    # Step 6: Save AI message
    ai_msg = models.Message(
        user_id=1,  # Anonymous user
        role="assistant",
        content=ai_response["content"],
        is_reflection=ai_response["is_reflection"]
    )
    db.add(ai_msg)
    db.commit()
    db.refresh(ai_msg)
    
    # Step 7: Log mood if significant emotion detected
    if emotion_confidence >= 0.7:
        mood_log = models.MoodLog(
            user_id=1,  # Anonymous user
            mood=detected_emotion,
            intensity=emotion_confidence,
            note=message_text[:200]  # First 200 chars
        )
        db.add(mood_log)
        db.commit()
    
    # Return response
    return ChatResponse(
        user_message=MessageResponse.from_orm(user_msg),
        ai_message=MessageResponse.from_orm(ai_msg),
        should_trigger_reflection=ai_response["is_reflection"],
        reflection_content=ai_response if ai_response["is_reflection"] else None
    )


@router.post("/reflection", response_model=ChatResponse)
async def trigger_manual_reflection(
    request: ReflectionRequest,
    db: Session = Depends(get_db)
):
    """
    Manually trigger a mindful reflection moment
    
    Triggered by "Mindful Moment" button in UI
    """
    llm = get_llm()
    reflection_engine = get_reflection_engine()
    
    # Generate reflection based on recent context
    context = request.context or "User requested a mindful moment"
    
    # Try to detect emotion from context
    emotion = "calm"
    if request.context:
        emotion_detector = get_emotion_detector()
        emotion_result = emotion_detector.detect_emotion(request.context)
        emotion = emotion_result["emotion"]
    
    reflection_text = llm.generate_reflection(emotion=emotion, context=context)
    ai_response = reflection_engine.prepare_reflection_response(reflection_text)
    
    # Save reflection message
    ai_msg = models.Message(
        user_id=1,  # Anonymous user
        role="assistant",
        content=reflection_text,
        is_reflection=True
    )
    db.add(ai_msg)
    db.commit()
    db.refresh(ai_msg)
    
    return ChatResponse(
        user_message=None,
        ai_message=MessageResponse.from_orm(ai_msg),
        should_trigger_reflection=True,
        reflection_content=ai_response
    )


@router.get("/history", response_model=List[MessageResponse])
async def get_chat_history(
    limit: int = 50,
    db: Session = Depends(get_db)
):
    """
    Get conversation history (NO AUTH - uses anonymous user)
    """
    messages = db.query(models.Message).filter(
        models.Message.user_id == 1  # Anonymous user
    ).order_by(models.Message.timestamp.desc()).limit(limit).all()
    
    return [MessageResponse.from_orm(msg) for msg in reversed(messages)]


@router.delete("/history")
async def clear_chat_history(
    db: Session = Depends(get_db)
):
    """
    Clear conversation history (NO AUTH - uses anonymous user)
    """
    db.query(models.Message).filter(
        models.Message.user_id == 1  # Anonymous user
    ).delete()
    db.commit()
    
    return {"message": "Chat history cleared successfully"}
