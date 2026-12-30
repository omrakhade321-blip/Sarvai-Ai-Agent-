import json
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.v1.auth import get_current_user, get_current_user_optional, get_or_create_guest_user
from app.models.user import User, UserMemory
from app.schemas.user import UserMemoryCreate, UserMemoryOut, UserUpdate, UserOut

router = APIRouter(prefix="/users", tags=["Citizen Profile & Memory"])

@router.get("/memories", response_model=List[UserMemoryOut])
def get_user_memories(
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    if not current_user:
        current_user = get_or_create_guest_user(db)
    memories = db.query(UserMemory).filter(
        UserMemory.user_id == current_user.id
    ).order_by(UserMemory.created_at.desc()).all()
    return memories


@router.post("/memories", response_model=UserMemoryOut)
def add_user_memory(
    mem_in: UserMemoryCreate,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    if not current_user:
        current_user = get_or_create_guest_user(db)
    # Check if key already exists
    existing = db.query(UserMemory).filter(
        UserMemory.user_id == current_user.id,
        UserMemory.key == mem_in.key
    ).first()

    if existing:
        existing.value = mem_in.value
        existing.category = mem_in.category
        existing.consent_granted = mem_in.consent_granted
        db.commit()
        db.refresh(existing)
        return existing

    new_mem = UserMemory(
        user_id=current_user.id,
        category=mem_in.category,
        key=mem_in.key,
        value=mem_in.value,
        consent_granted=mem_in.consent_granted
    )
    db.add(new_mem)
    db.commit()
    db.refresh(new_mem)
    return new_mem


@router.delete("/memories/{mem_id}")
def delete_user_memory(
    mem_id: int,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    if not current_user:
        current_user = get_or_create_guest_user(db)
    mem = db.query(UserMemory).filter(
        UserMemory.id == mem_id,
        UserMemory.user_id == current_user.id
    ).first()
    if not mem:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Memory item not found")
    db.delete(mem)
    db.commit()
    return {"message": "Memory successfully erased with citizen consent"}


@router.put("/profile", response_model=UserOut)
def update_profile(
    user_in: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if user_in.full_name is not None:
        current_user.full_name = user_in.full_name
    if user_in.preferred_language is not None:
        current_user.preferred_language = user_in.preferred_language
    if user_in.age_group is not None:
        current_user.age_group = user_in.age_group
    if user_in.professions is not None:
        current_user.professions = json.dumps(user_in.professions)
    if user_in.location is not None:
        current_user.location = user_in.location
    if user_in.accessibility_prefs is not None:
        current_user.accessibility_prefs = json.dumps(user_in.accessibility_prefs)

    db.commit()
    db.refresh(current_user)

    return {
        "id": current_user.id,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "preferred_language": current_user.preferred_language,
        "age_group": current_user.age_group,
        "professions": json.loads(current_user.professions) if current_user.professions else [],
        "location": current_user.location,
        "is_admin": current_user.is_admin,
        "is_active": current_user.is_active,
        "created_at": current_user.created_at,
        "preferences": current_user.preferences
    }

