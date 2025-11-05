"""
Pydantic schemas for Journal API endpoints
"""
from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class JournalEntryCreate(BaseModel):
    """Schema for creating journal entry"""
    title: Optional[str] = None
    content: str
    emotion: Optional[str] = None
    tags: Optional[str] = None
    is_reflection: bool = False


class JournalEntryResponse(BaseModel):
    """Schema for journal entry response"""
    id: int
    title: Optional[str] = None
    content: str
    emotion: Optional[str] = None
    tags: Optional[str] = None
    is_reflection: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


class MoodLogCreate(BaseModel):
    """Schema for creating mood log"""
    mood: str
    intensity: Optional[float] = None
    note: Optional[str] = None


class MoodLogResponse(BaseModel):
    """Schema for mood log response"""
    id: int
    mood: str
    intensity: Optional[float] = None
    note: Optional[str] = None
    timestamp: datetime
    
    class Config:
        from_attributes = True
