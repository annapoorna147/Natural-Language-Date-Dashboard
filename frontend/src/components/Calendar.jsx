import { useState, useEffect } from "react";
import axios from "axios";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  isToday
} from "date-fns";

import {
  ChevronLeft,
  ChevronRight,
  CalendarDays
} from "lucide-react";

const API = "http://127.0.0.1:8000";

function Calendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");

  const fetchEvents = async () => {
    try {
      const response = await axios.get(`${API}/api/v1/events/`);
      setEvents(response.data);
      setError("");
    } catch {
      setError("Unable to load calendar events. Check the backend.");
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);

  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });

  const calendarDays = eachDayOfInterval({
    start: calendarStart,
    end: calendarEnd
  });

  const getEventsForDay = (day) => {
    return events.filter(event =>
      isSameDay(new Date(event.event_datetime), day)
    );
  };

  const selectedEvents = getEventsForDay(selectedDate);

  return (
    <section className="calendar-section" id="calendar">
      <div className="calendar-heading">
        <div>
          <span className="eyebrow">YOUR SCHEDULE</span>
          <h2>Smart Calendar</h2>
          <p>See all your events in one place.</p>
        </div>

        <button className="calendar-today" onClick={() => {
          const today = new Date();
          setCurrentMonth(today);
          setSelectedDate(today);
        }}>
          Today
        </button>
      </div>

      <div className="calendar-card">
        <div className="calendar-toolbar">
          <h3>{format(currentMonth, "MMMM yyyy")}</h3>

          <div className="calendar-navigation">
            <button
              aria-label="Previous month"
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            >
              <ChevronLeft />
            </button>

            <button
              aria-label="Next month"
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            >
              <ChevronRight />
            </button>
          </div>
        </div>

        <div className="calendar-grid">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
            <div className="calendar-weekday" key={day}>
              {day}
            </div>
          ))}

          {calendarDays.map(day => {
            const dayEvents = getEventsForDay(day);
            const selected = isSameDay(day, selectedDate);

            return (
              <button
                key={day.toISOString()}
                className={[
                  "calendar-day",
                  !isSameMonth(day, currentMonth) ? "outside-month" : "",
                  isToday(day) ? "today" : "",
                  selected ? "selected" : ""
                ].join(" ")}
                onClick={() => setSelectedDate(day)}
              >
                <span>{format(day, "d")}</span>

                {dayEvents.length > 0 && (
                  <span className="calendar-event-count">
                    {dayEvents.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="calendar-legend">
          <span><i className="today-dot" /> Today</span>
          <span><i className="event-dot" /> Has events</span>
        </div>
      </div>

      <div className="selected-date-panel">
        <div className="selected-date-heading">
          <div className="heading-icon"><CalendarDays /></div>
          <div>
            <h3>{format(selectedDate, "EEEE, dd MMMM yyyy")}</h3>
            <p>{selectedEvents.length} scheduled event(s)</p>
          </div>
        </div>

        {error && <p className="error">{error}</p>}

        {selectedEvents.length === 0 ? (
          <p className="empty-events">
            No events scheduled for this date.
          </p>
        ) : (
          selectedEvents.map(event => (
            <div className="calendar-event-item" key={event.id}>
              <div className="calendar-event-marker" />
              <div>
                <strong>{event.title}</strong>
                <p>{event.description || "No description"}</p>
                <small>
                  {format(new Date(event.event_datetime), "hh:mm a")}
                </small>
              </div>
            </div>
          ))
        )}

        <button className="calendar-refresh" onClick={fetchEvents}>
          Refresh events
        </button>
      </div>
    </section>
  );
}

export default Calendar;
