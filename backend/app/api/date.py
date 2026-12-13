from fastapi import APIRouter
from app.schemas.date import DateParseRequest, DateParseResponse
from app.services.date_parser import parse_natural_date

router = APIRouter(
    prefix="/api/v1/date",
    tags=["Date Parser"]
)


@router.post("/parse", response_model=DateParseResponse)
def parse_date(request: DateParseRequest):

    result = parse_natural_date(request.text)

    if result is None:
        return DateParseResponse(
            original_text=request.text,
            parsed_datetime=None,
            date=None,
            time=None,
            timezone="Asia/Kolkata",
            success=False,
            message="Could not understand the date expression."
        )

    return DateParseResponse(
        original_text=request.text,
        parsed_datetime=result["parsed_datetime"],
        date=result["date"],
        time=result["time"],
        timezone=result["timezone"],
        success=True,
        message="Date interpreted successfully."
    )
