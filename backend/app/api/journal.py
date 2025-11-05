"""
Journal API endpoints
Save and retrieve journal entries and reflections
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from ..db.session import get_db
from ..db import models
from ..schemas.journal import JournalEntryCreate, JournalEntryResponse
from ..core.auth import get_current_user

router = APIRouter(prefix="/journal", tags=["Journal"])


@router.post("/entries", response_model=JournalEntryResponse, status_code=status.HTTP_201_CREATED)
async def create_journal_entry(
    entry_data: JournalEntryCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Create a new journal entry
    
    - Can be used to save reflections or personal thoughts
    - Supports tags and emotion tracking
    """
    new_entry = models.JournalEntry(
        user_id=current_user.id,
        title=entry_data.title,
        content=entry_data.content,
        emotion=entry_data.emotion,
        tags=entry_data.tags,
        is_reflection=entry_data.is_reflection
    )
    
    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)
    
    return JournalEntryResponse.from_orm(new_entry)


@router.get("/entries", response_model=List[JournalEntryResponse])
async def get_journal_entries(
    limit: int = 20,
    offset: int = 0,
    reflection_only: bool = False,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get journal entries for current user
    
    - Supports pagination with limit and offset
    - Can filter for reflection entries only
    - Ordered by creation date (newest first)
    """
    query = db.query(models.JournalEntry).filter(
        models.JournalEntry.user_id == current_user.id
    )
    
    if reflection_only:
        query = query.filter(models.JournalEntry.is_reflection == True)
    
    entries = query.order_by(
        models.JournalEntry.created_at.desc()
    ).offset(offset).limit(limit).all()
    
    return [JournalEntryResponse.from_orm(entry) for entry in entries]


@router.get("/entries/{entry_id}", response_model=JournalEntryResponse)
async def get_journal_entry(
    entry_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get a specific journal entry by ID
    """
    entry = db.query(models.JournalEntry).filter(
        models.JournalEntry.id == entry_id,
        models.JournalEntry.user_id == current_user.id
    ).first()
    
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Journal entry not found"
        )
    
    return JournalEntryResponse.from_orm(entry)


@router.put("/entries/{entry_id}", response_model=JournalEntryResponse)
async def update_journal_entry(
    entry_id: int,
    entry_data: JournalEntryCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Update a journal entry
    """
    entry = db.query(models.JournalEntry).filter(
        models.JournalEntry.id == entry_id,
        models.JournalEntry.user_id == current_user.id
    ).first()
    
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Journal entry not found"
        )
    
    # Update fields
    entry.title = entry_data.title
    entry.content = entry_data.content
    entry.emotion = entry_data.emotion
    entry.tags = entry_data.tags
    
    db.commit()
    db.refresh(entry)
    
    return JournalEntryResponse.from_orm(entry)


@router.delete("/entries/{entry_id}")
async def delete_journal_entry(
    entry_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Delete a journal entry
    """
    entry = db.query(models.JournalEntry).filter(
        models.JournalEntry.id == entry_id,
        models.JournalEntry.user_id == current_user.id
    ).first()
    
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Journal entry not found"
        )
    
    db.delete(entry)
    db.commit()
    
    return {"message": "Journal entry deleted successfully"}


@router.get("/stats")
async def get_journal_stats(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get journal statistics for current user
    
    - Total entries
    - Reflection count
    - Recent activity
    """
    total_entries = db.query(models.JournalEntry).filter(
        models.JournalEntry.user_id == current_user.id
    ).count()
    
    reflection_count = db.query(models.JournalEntry).filter(
        models.JournalEntry.user_id == current_user.id,
        models.JournalEntry.is_reflection == True
    ).count()
    
    recent_entries = db.query(models.JournalEntry).filter(
        models.JournalEntry.user_id == current_user.id
    ).order_by(models.JournalEntry.created_at.desc()).limit(5).all()
    
    return {
        "total_entries": total_entries,
        "reflection_count": reflection_count,
        "regular_entries": total_entries - reflection_count,
        "recent_entries": [JournalEntryResponse.from_orm(e) for e in recent_entries]
    }
