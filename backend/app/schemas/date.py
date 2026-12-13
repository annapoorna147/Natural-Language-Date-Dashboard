from pydantic import BaseModel, Field


class DateParseRequest(BaseModel):
    text: str = Field(
        ...,
        min_length=1,
        description="Natural language date expression"
    )


class DateParseResponse(BaseModel):
    original_text: str
    parsed_datetime: str | None
    date: str | None
    time: str | None
    timezone: str
    success: bool
    message: str
