import json
from datetime import timedelta
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import verify_password, get_password_hash, create_access_token, decode_access_token
from app.core.config import settings
from app.models.user import User, UserPreference
from app.models.reminder import Notification
from app.schemas.user import UserRegister, UserLogin, UserOut, Token, UserPreferenceUpdate, UserPreferenceOut

router = APIRouter(prefix="/auth", tags=["Authentication"])

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/auth/login")
oauth2_scheme_optional = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/auth/login", auto_error=False)

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    user_id = decode_access_token(token)
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    user = db.query(User).filter(User.id == int(user_id)).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return user

def get_current_user_optional(
    token: Optional[str] = Depends(oauth2_scheme_optional),
    db: Session = Depends(get_db)
) -> Optional[User]:
    if not token:
        return None
    user_id = decode_access_token(token)
    if not user_id:
        return None
    return db.query(User).filter(User.id == int(user_id)).first()

def get_or_create_guest_user(db: Session) -> User:
    guest = db.query(User).filter(User.email == "guest.citizen@sarvai.in").first()
    if not guest:
        guest = User(
            email="guest.citizen@sarvai.in",
            hashed_password=get_password_hash("guest12345"),
            full_name="Guest Citizen",
            preferred_language="en",
            age_group="adult",
            professions=json.dumps(["general citizen"]),
            location="India",
            is_admin=False
        )
        db.add(guest)
        db.commit()
        db.refresh(guest)
    return guest


@router.post("/register", response_model=Token)
def register(user_in: UserRegister, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user_in.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address already exists."
        )

    user = User(
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
        full_name=user_in.full_name,
        preferred_language=user_in.preferred_language,
        age_group=user_in.age_group,
        professions=json.dumps(user_in.professions or []),
        location=user_in.location or "India",
        accessibility_prefs=json.dumps(user_in.accessibility_prefs or {}),
        is_admin=False
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # Create default user preferences
    pref = UserPreference(
        user_id=user.id,
        dark_mode=False,
        text_size="normal",
        high_contrast=False,
        voice_enabled=False,
        simple_mode=False,
        auto_read=False
    )
    db.add(pref)

    # Add welcome notification
    welcome_notif = Notification(
        user_id=user.id,
        title="Welcome to SARVAI – One AI for Every Citizen",
        message="Your universal personal AI platform is ready. Ask questions, switch agents, upload documents, or explore specialized services.",
        category="system"
    )
    db.add(welcome_notif)
    db.commit()

    # Generate token
    token = create_access_token(subject=user.id)
    user_dict = {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "preferred_language": user.preferred_language,
        "age_group": user.age_group,
        "professions": json.loads(user.professions) if user.professions else [],
        "location": user.location,
        "is_admin": user.is_admin,
        "is_active": user.is_active,
        "created_at": user.created_at,
        "preferences": pref
    }

    return {"access_token": token, "token_type": "bearer", "user": user_dict}


@router.post("/login", response_model=Token)
def login(login_data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == login_data.email).first()
    if not user or not verify_password(login_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = create_access_token(subject=user.id)
    user_dict = {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "preferred_language": user.preferred_language,
        "age_group": user.age_group,
        "professions": json.loads(user.professions) if user.professions else [],
        "location": user.location,
        "is_admin": user.is_admin,
        "is_active": user.is_active,
        "created_at": user.created_at,
        "preferences": user.preferences
    }
    return {"access_token": token, "token_type": "bearer", "user": user_dict}


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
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


@router.put("/preferences", response_model=UserPreferenceOut)
def update_preferences(
    pref_in: UserPreferenceUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    pref = db.query(UserPreference).filter(UserPreference.user_id == current_user.id).first()
    if not pref:
        pref = UserPreference(user_id=current_user.id)
        db.add(pref)

    for field, value in pref_in.model_dump().items():
        setattr(pref, field, value)

    db.commit()
    db.refresh(pref)
    return pref
