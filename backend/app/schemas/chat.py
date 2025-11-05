"""
Pydantic schemas for Chat API endpoints
"""
from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class MessageCreate(BaseModel):
    """Schema for creating a new message"""
    content: str
    audio_data: Optional[str] = None  # base64 encoded audio for STT


class MessageResponse(BaseModel):
    """Schema for message response"""
    id: int
    role: str
    content: str
    detected_emotion: Optional[str] = None
    detected_language: Optional[str] = None
    is_reflection: bool = False
    audio_path: Optional[str] = None
    timestamp: datetime
    
    class Config:
        from_attributes = True


class ChatResponse(BaseModel):
    """Schema for chat API response with AI reply"""
    user_message: MessageResponse
    ai_message: MessageResponse
    should_trigger_reflection: bool = False
    reflection_content: Optional[str] = None


class ReflectionRequest(BaseModel):
    """Schema for manual reflection request"""
    context: Optional[str] = None  # Optional context for better reflection
