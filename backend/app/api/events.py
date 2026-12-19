from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import asc
from datetime import datetime, timezone

from app.core.database import get_db
from app.models.event import Event
from app.schemas.event import EventCreate, EventUpdate, EventResponse, SmartEventCreate
from app.services.date_parser import parse_natural_date

router = APIRouter(prefix="/api/v1/events", tags=["Events"])


@router.post("/", response_model=EventResponse, status_code=201)
def create_event(request: EventCreate, db: Session = Depends(get_db)):
    event = Event(
        title=request.title,
        description=request.description,
        event_datetime=request.event_datetime.isoformat(),
        created_at=datetime.now(timezone.utc)
    )

    db.add(event)
    db.commit()
    db.refresh(event)
    return event




@router.post("/smart", response_model=EventResponse, status_code=201)
def create_smart_event(
    request: SmartEventCreate,
    db: Session = Depends(get_db)
):
    result = parse_natural_date(request.natural_date)

    if result is None:
        raise HTTPException(
            status_code=422,
            detail="Could not understand the date expression. Try 'tomorrow at 10 AM'."
        )

    parsed_datetime = datetime.fromisoformat(result["parsed_datetime"])

    event = Event(
        title=request.title,
        description=request.description,
        event_datetime=parsed_datetime.isoformat(),
        created_at=datetime.now(timezone.utc)
    )

    db.add(event)
    db.commit()
    db.refresh(event)

    return event

@router.get("/", response_model=list[EventResponse])
def get_events(db: Session = Depends(get_db)):
    return db.query(Event).order_by(asc(Event.event_datetime)).all()


@router.get("/upcoming", response_model=list[EventResponse])
def get_upcoming_events(db: Session = Depends(get_db)):
    now = datetime.now(timezone.utc).isoformat()

    return (
        db.query(Event)
        .filter(Event.event_datetime >= now)
        .order_by(asc(Event.event_datetime))
        .all()
    )


@router.get("/{event_id}", response_model=EventResponse)
def get_event(event_id: int, db: Session = Depends(get_db)):
    event = db.query(Event).filter(Event.id == event_id).first()

    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")

    return event


@router.put("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: int,
    request: EventUpdate,
    db: Session = Depends(get_db)
):
    event = db.query(Event).filter(Event.id == event_id).first()

    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")

    updates = request.model_dump(exclude_unset=True)

    for key, value in updates.items():
        if key == "event_datetime" and value is not None:
            value = value.isoformat()
        setattr(event, key, value)

    db.commit()
    db.refresh(event)
    return event


@router.delete("/{event_id}")
def delete_event(event_id: int, db: Session = Depends(get_db)):
    event = db.query(Event).filter(Event.id == event_id).first()

    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")

    db.delete(event)
    db.commit()

    return {
        "message": "Event deleted successfully",
        "event_id": event_id
    }
