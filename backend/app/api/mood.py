"""
Mood tracking API endpoints
Track and analyze emotional patterns over time
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from datetime import datetime, timedelta

from ..db.session import get_db
from ..db import models
from ..schemas.journal import MoodLogCreate, MoodLogResponse
from ..core.auth import get_current_user

router = APIRouter(prefix="/mood", tags=["Mood"])


@router.post("/log", response_model=MoodLogResponse, status_code=status.HTTP_201_CREATED)
async def log_mood(
    mood_data: MoodLogCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Log current mood
    
    - Manual mood logging by user
    - Auto-logged during chat if strong emotion detected
    """
    new_mood = models.MoodLog(
        user_id=current_user.id,
        mood=mood_data.mood,
        intensity=mood_data.intensity,
        note=mood_data.note
    )
    
    db.add(new_mood)
    db.commit()
    db.refresh(new_mood)
    
    return MoodLogResponse.from_orm(new_mood)


@router.get("/logs", response_model=List[MoodLogResponse])
async def get_mood_logs(
    limit: int = 30,
    days: int = 7,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get mood logs for current user
    
    - Default: last 7 days, max 30 entries
    - Ordered by timestamp (newest first)
    """
    start_date = datetime.utcnow() - timedelta(days=days)
    
    logs = db.query(models.MoodLog).filter(
        models.MoodLog.user_id == current_user.id,
        models.MoodLog.timestamp >= start_date
    ).order_by(models.MoodLog.timestamp.desc()).limit(limit).all()
    
    return [MoodLogResponse.from_orm(log) for log in logs]


@router.get("/trends")
async def get_mood_trends(
    days: int = 7,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get mood trends and analytics
    
    - Emotion frequency distribution
    - Most common moods
    - Average intensity
    - Trend over time
    """
    start_date = datetime.utcnow() - timedelta(days=days)
    
    # Get all mood logs in date range
    logs = db.query(models.MoodLog).filter(
        models.MoodLog.user_id == current_user.id,
        models.MoodLog.timestamp >= start_date
    ).all()
    
    if not logs:
        return {
            "total_logs": 0,
            "date_range_days": days,
            "emotion_distribution": {},
            "average_intensity": 0.0,
            "most_common_mood": None,
            "trend": "insufficient_data"
        }
    
    # Calculate emotion distribution
    emotion_counts = {}
    total_intensity = 0
    intensity_count = 0
    
    for log in logs:
        emotion_counts[log.mood] = emotion_counts.get(log.mood, 0) + 1
        if log.intensity is not None:
            total_intensity += log.intensity
            intensity_count += 1
    
    # Find most common mood
    most_common = max(emotion_counts.items(), key=lambda x: x[1])
    
    # Calculate average intensity
    avg_intensity = total_intensity / intensity_count if intensity_count > 0 else 0.0
    
    # Analyze trend (simple: compare first half vs second half)
    mid_point = len(logs) // 2
    if mid_point > 0:
        first_half = logs[:mid_point]
        second_half = logs[mid_point:]
        
        # Count negative emotions (sadness, fear, anger)
        negative_emotions = ["sadness", "fear", "anger"]
        
        first_negative = sum(1 for log in first_half if log.mood in negative_emotions)
        second_negative = sum(1 for log in second_half if log.mood in negative_emotions)
        
        if second_negative < first_negative:
            trend = "improving"
        elif second_negative > first_negative:
            trend = "declining"
        else:
            trend = "stable"
    else:
        trend = "insufficient_data"
    
    return {
        "total_logs": len(logs),
        "date_range_days": days,
        "emotion_distribution": emotion_counts,
        "average_intensity": round(avg_intensity, 2),
        "most_common_mood": most_common[0],
        "most_common_count": most_common[1],
        "trend": trend
    }


@router.get("/summary")
async def get_mood_summary(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get overall mood tracking summary
    
    - All-time stats
    - Recent trends
    - Recommendations
    """
    # Total mood logs
    total_logs = db.query(models.MoodLog).filter(
        models.MoodLog.user_id == current_user.id
    ).count()
    
    # Last 7 days stats
    week_ago = datetime.utcnow() - timedelta(days=7)
    recent_logs = db.query(models.MoodLog).filter(
        models.MoodLog.user_id == current_user.id,
        models.MoodLog.timestamp >= week_ago
    ).count()
    
    # Most tracked emotion (all time)
    most_tracked = db.query(
        models.MoodLog.mood,
        func.count(models.MoodLog.id).label('count')
    ).filter(
        models.MoodLog.user_id == current_user.id
    ).group_by(models.MoodLog.mood).order_by(func.count(models.MoodLog.id).desc()).first()
    
    return {
        "total_moods_tracked": total_logs,
        "logs_this_week": recent_logs,
        "most_tracked_emotion": most_tracked[0] if most_tracked else None,
        "most_tracked_count": most_tracked[1] if most_tracked else 0,
        "tracking_since": db.query(models.MoodLog).filter(
            models.MoodLog.user_id == current_user.id
        ).order_by(models.MoodLog.timestamp).first().timestamp if total_logs > 0 else None
    }
