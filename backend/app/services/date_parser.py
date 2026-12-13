import dateparser
from datetime import datetime
from zoneinfo import ZoneInfo


def parse_natural_date(text: str, timezone: str = "Asia/Kolkata"):
    try:
        user_timezone = ZoneInfo(timezone)
        current_time = datetime.now(user_timezone)

        parsed_date = dateparser.parse(
            text,
            settings={
                "TIMEZONE": timezone,
                "RETURN_AS_TIMEZONE_AWARE": True,
                "PREFER_DATES_FROM": "future",
                "RELATIVE_BASE": current_time
            }
        )

        if parsed_date is None:
            return None

        parsed_date = parsed_date.astimezone(user_timezone)

        return {
            "parsed_datetime": parsed_date.isoformat(),
            "date": parsed_date.strftime("%Y-%m-%d"),
            "time": parsed_date.strftime("%I:%M %p"),
            "timezone": timezone
        }

    except (ValueError, KeyError):
        return None
