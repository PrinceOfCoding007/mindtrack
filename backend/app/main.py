"""
MindTrack Backend - Main FastAPI Application
Local-first emotional wellness AI companion
"""
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import logging
import time

from .core.settings import settings
from .db.init_db import init_db
from .db.session import SessionLocal
from .api import auth, chat, journal, mood

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Local-first emotional wellness AI companion with mindful reflection",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# CORS middleware for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request logging middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):
    """Log all requests with timing"""
    start_time = time.time()
    
    response = await call_next(request)
    
    process_time = time.time() - start_time
    logger.info(
        f"{request.method} {request.url.path} - "
        f"Status: {response.status_code} - "
        f"Time: {process_time:.3f}s"
    )
    
    return response


# Exception handlers
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Handle unexpected exceptions gracefully"""
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "detail": "An unexpected error occurred. Please try again.",
            "error": str(exc) if settings.DEBUG else None
        }
    )


# Startup event
@app.on_event("startup")
async def startup_event():
    """Initialize services on startup"""
    logger.info("[*] Starting MindTrack backend...")
    
    # Initialize database
    try:
        db = SessionLocal()
        init_db()  # Don't pass db to skip demo user creation
        db.close()
        logger.info("[+] Database initialized")
    except Exception as e:
        logger.error(f"[-] Database initialization failed: {e}")
    
    # Check LLM connection (Groq or Ollama)
    from .services.ollama_llm import get_llm
    llm = get_llm()
    llm_name = "Groq" if settings.USE_GROQ else "Ollama"
    if llm.check_connection():
        model = getattr(llm, 'model', 'unknown')
        logger.info(f"[+] Connected to {llm_name} ({model})")
    else:
        logger.warning(f"[!] {llm_name} not connected - AI responses will use fallback")
    
    logger.info(f"[+] {settings.APP_NAME} v{settings.APP_VERSION} ready!")


# Health check endpoint
@app.get("/", tags=["Health"])
async def root():
    """Health check endpoint"""
    return {
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "healthy",
        "message": "MindTrack API is running 🧘‍♀️"
    }


@app.get("/health", tags=["Health"])
async def health_check():
    """Detailed health check with service status"""
    from .services.ollama_llm import get_llm
    
    llm = get_llm()
    llm_status = llm.check_connection()
    llm_name = "groq" if settings.USE_GROQ else "ollama"
    
    return {
        "status": "healthy",
        "services": {
            "database": "connected",
            "llm": llm_name,
            "llm_status": "connected" if llm_status else "disconnected",
            "whisper": "ready",
            "emotion_detector": "ready",
            "tts": "ready"
        },
        "warnings": [] if llm_status else [f"{llm_name.title()} not connected - using fallback responses"]
    }


# Include API routers
app.include_router(auth.router, prefix="/api")
app.include_router(chat.router, prefix="/api")
app.include_router(journal.router, prefix="/api")
app.include_router(mood.router, prefix="/api")


# Development info endpoint
if settings.DEBUG:
    @app.get("/api/info", tags=["Debug"])
    async def get_info():
        """Get application configuration (debug only)"""
        from .services.tts_local import get_tts_engine
        tts = get_tts_engine()
        
        return {
            "app_name": settings.APP_NAME,
            "version": settings.APP_VERSION,
            "debug": settings.DEBUG,
            "ollama_model": settings.OLLAMA_MODEL,
            "whisper_model": settings.WHISPER_MODEL,
            "emotion_model": settings.EMOTION_MODEL,
            "supported_languages": ["en", "hi", "pa"],
            "reflection_triggers": {
                "emotions": settings.REFLECTION_EMOTIONS,
                "keywords": settings.REFLECTION_KEYWORDS
            },
            "tts_voices": tts.get_available_voices()
        }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG,
        log_level="info"
    )
