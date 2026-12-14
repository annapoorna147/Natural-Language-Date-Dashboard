from sqlalchemy import Column, Integer, String, Text, DateTime
from app.core.database import Base


class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String(200), nullable=False)

    description = Column(Text, nullable=True)

    event_datetime = Column(
        String(50),
        nullable=False,
        index=True
    )

    created_at = Column(
        DateTime,
        nullable=False
    )
