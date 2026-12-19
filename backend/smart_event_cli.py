import json
import urllib.request
import urllib.error

API_URL = "http://127.0.0.1:8000/api/v1/events/smart"


def create_smart_event():
    print("\n===== DateFlow Smart Event Creator =====\n")

    title = input("Event title: ").strip()
    description = input("Description (optional): ").strip()
    natural_date = input("When? (e.g., tomorrow at 10 AM): ").strip()

    if not title or not natural_date:
        print("\nTitle and date expression are required.")
        return

    payload = {
        "title": title,
        "description": description or None,
        "natural_date": natural_date
    }

    request = urllib.request.Request(
        API_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST"
    )

    try:
        with urllib.request.urlopen(request) as response:
            result = json.loads(response.read().decode())

        print("\n===== EVENT CREATED SUCCESSFULLY =====")
        print("Event ID:", result["id"])
        print("Title:", result["title"])
        print("Description:", result["description"])
        print("Date & Time:", result["event_datetime"])
        print("=====================================\n")

    except urllib.error.HTTPError as error:
        message = error.read().decode()
        print("\nFailed to create event.")
        print("Error:", message)

    except urllib.error.URLError:
        print("\nBackend is not running.")
        print("Start the backend and try again.")


if __name__ == "__main__":
    create_smart_event()
