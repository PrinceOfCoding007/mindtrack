"""
SQLAlchemy database models for mindtrack
"""
from sqlalchemy import Column, Integer, String, Text, DateTime, Float, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()


class User(Base):
    """User model - stores basic user info"""
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    email = Column(String(100), unique=True, nullable=True)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(100), nullable=True)
    preferred_language = Column(String(10), default="en")  # en, hi, pa
    created_at = Column(DateTime, default=datetime.utcnow)
    last_active = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    messages = relationship("Message", back_populates="user", cascade="all, delete-orphan")
    journal_entries = relationship("JournalEntry", back_populates="user", cascade="all, delete-orphan")
    mood_logs = relationship("MoodLog", back_populates="user", cascade="all, delete-orphan")


class Message(Base):
    """Message model - stores chat history"""
    __tablename__ = "messages"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    role = Column(String(20), nullable=False)  # "user" or "assistant"
    content = Column(Text, nullable=False)
    detected_emotion = Column(String(50), nullable=True)  # sadness, joy, anger, etc.
    detected_language = Column(String(10), nullable=True)  # en, hi, pa
    is_reflection = Column(Boolean, default=False)  # True if this triggered reflection mode
    audio_path = Column(String(255), nullable=True)  # path to TTS audio file if generated
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    
    # Relationships
    user = relationship("User", back_populates="messages")


class JournalEntry(Base):
    """Journal model - stores user reflections and saved moments"""
    __tablename__ = "journal_entries"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(200), nullable=True)
    content = Column(Text, nullable=False)
    emotion = Column(String(50), nullable=True)
    tags = Column(String(255), nullable=True)  # comma-separated tags
    is_reflection = Column(Boolean, default=False)  # saved from reflection mode
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    
    # Relationships
    user = relationship("User", back_populates="journal_entries")


class MoodLog(Base):
    """Mood log model - tracks emotional trends over time"""
    __tablename__ = "mood_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    mood = Column(String(50), nullable=False)  # joy, sadness, anger, fear, etc.
    intensity = Column(Float, nullable=True)  # 0.0 to 1.0 confidence score
    note = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    
    # Relationships
    user = relationship("User", back_populates="mood_logs")
