"""
Core settings for mindtrack backend
Environment variables and configuration management
"""
from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    """Application settings - modify .env file to customize"""
    
    # App Config
    APP_NAME: str = "MindTrack"
    APP_VERSION: str = "0.1.0"
    DEBUG: bool = True
    
    # Database
    DATABASE_URL: str = "sqlite:///./mindtrack.db"
    
    # JWT Auth (local only for POC)
    SECRET_KEY: str = "mindtrack-local-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # AI Models (Local or Cloud)
    USE_GROQ: bool = True  # Set to False to use Ollama only (will auto-fallback if Groq fails)
    GROQ_API_KEY: Optional[str] = None  # Groq API key
    GROQ_MODEL: str = "llama-3.3-70b-versatile"  # Groq model name
    
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "phi"  # tiny model (2.7B), works on low-end systems
    WHISPER_MODEL: str = "tiny"  # tiny, base, small, medium, large
    EMOTION_MODEL: str = "bhadresh-savani/distilbert-base-uncased-emotion"
    
    # TTS Settings
    TTS_RATE: int = 140  # words per minute (slower for reflection)
    TTS_VOLUME: float = 0.9
    
    # Reflection Mode
    REFLECTION_EMOTIONS: list = ["sadness", "stress", "anxiety", "fear"]
    REFLECTION_KEYWORDS: list = ["motivation", "advice", "poem", "quote", "inspire"]
    
    # CORS
    CORS_ORIGINS: list = ["http://localhost:5173", "http://localhost:3000"]
    
    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
