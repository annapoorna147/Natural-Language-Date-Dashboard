import { useState, useEffect } from "react";
import axios from "axios";
import Calendar from "./components/Calendar";
import UpcomingEvents from "./components/UpcomingEvents";
import {
  CalendarDays, LayoutDashboard, Clock, Settings,
  Search, Sparkles, ArrowRight, CheckCircle2,
  Plus, Trash2, RefreshCw
} from "lucide-react";

const API = "http://127.0.0.1:8000";

function App() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [events, setEvents] = useState([]);
  const [eventTitle, setEventTitle] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [eventDateTime, setEventDateTime] = useState("");
  const [eventMessage, setEventMessage] = useState("");
  const [eventLoading, setEventLoading] = useState(false);
  const [editingEventId, setEditingEventId] = useState(null);

  const parseDate = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await axios.post(
        `${API}/api/v1/date/parse`,
        { text: query }
      );

      if (response.data.success) {
        setResult(response.data);
      } else {
        setError(response.data.message);
      }
    } catch {
      setError("Cannot connect to the backend. Check that FastAPI is running.");
    } finally {
      setLoading(false);
    }
  };

  const fetchEvents = async () => {
    try {
      const response = await axios.get(`${API}/api/v1/events/`);
      setEvents(response.data);
    } catch {
      setEventMessage("Unable to load events. Check the backend.");
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const createEvent = async (e) => {
    e.preventDefault();

    if (!eventTitle.trim() || !eventDateTime) return;

    setEventLoading(true);
    setEventMessage("");

    try {
      const eventData = {
        title: eventTitle,
        description: eventDescription,
        event_datetime: new Date(eventDateTime).toISOString()
      };

      if (editingEventId !== null) {
        await axios.put(`${API}/api/v1/events/${editingEventId}`, eventData);
        setEventMessage("Event updated successfully!");
      } else {
        await axios.post(`${API}/api/v1/events/`, eventData);
        setEventMessage("Event created successfully!");
      }

      setEventTitle("");
      setEventDescription("");
      setEventDateTime("");
      setEditingEventId(null);
      await fetchEvents();
    } catch {
      setEventMessage("Could not create event. Please check the details.");
    } finally {
      setEventLoading(false);
    }
  };

  const editEvent = (event) => {
    setEditingEventId(event.id);
    setEventTitle(event.title);
    setEventDescription(event.description || "");

    const localDate = new Date(event.event_datetime);
    const offset = localDate.getTimezoneOffset();
    const localDateTime = new Date(localDate.getTime() - offset * 60000)
      .toISOString()
      .slice(0, 16);

    setEventDateTime(localDateTime);
    setEventMessage("Editing event: " + event.title);

    document.querySelector(".event-form")?.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  };

  const deleteEvent = async (id) => {
    try {
      await axios.delete(`${API}/api/v1/events/${id}`);
      setEventMessage("Event deleted successfully.");
      await fetchEvents();
    } catch {
      setEventMessage("Could not delete this event.");
    }
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><CalendarDays /></div>
          <span>DateFlow</span>
        </div>

        <p className="menu-label">WORKSPACE</p>

        <nav>
          <a className="nav-item active" href="#dashboard">
            <LayoutDashboard /> Dashboard
          </a>
          <a className="nav-item" href="#calendar">
            <CalendarDays /> Calendar
          </a>
          <a className="nav-item" href="#events">
            <Clock /> Events
          </a>
        </nav>

        <div className="sidebar-bottom">
          <a className="nav-item" href="#settings">
            <Settings /> Settings
          </a>

          <div className="profile">
            <div className="avatar">A</div>
            <div>
              <strong>My Workspace</strong>
              <small>Personal planner</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main" id="dashboard">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace /</span> Dashboard
          </div>
          <div className="timezone">🌏 Asia/Kolkata</div>
        </header>

        <section className="welcome">
          <div>
            <span className="eyebrow">YOUR INTELLIGENT DATE ASSISTANT</span>
            <h1>Plan your time,<br />naturally.</h1>
            <p>Turn everyday language into organized dates and schedules.</p>
          </div>

          <div className="welcome-icon">
            <CalendarDays size={65} />
          </div>
        </section>

        <section className="parser-card">
          <div className="section-heading">
            <div className="heading-icon"><Sparkles /></div>
            <div>
              <h2>Natural Language Date Parser</h2>
              <p>Tell us when, and we'll figure out the date.</p>
            </div>
          </div>

          <div className="input-wrapper">
            <Search />

            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === "Enter" && parseDate()}
              placeholder='Try "Tomorrow at 5 PM" or "Next Friday"...'
            />

            <button onClick={parseDate} disabled={loading}>
              {loading ? "Thinking..." : "Interpret date"}
              <ArrowRight size={17} />
            </button>
          </div>

          <div className="examples">
            <span>Try:</span>

            {["Tomorrow at 5 PM", "In 15 days", "Next Friday"].map(item => (
              <button key={item} onClick={() => setQuery(item)}>
                {item}
              </button>
            ))}
          </div>

          {error && <div className="error">{error}</div>}

          {result && (
            <div className="result-card">
              <div className="result-title">
                <CheckCircle2 /> Date interpreted successfully
              </div>

              <h2>{result.date}</h2>
              <p>{result.time} · {result.timezone}</p>
              <small>Original expression: {result.original_text}</small>
            </div>
          )}
        </section>

        <section className="stats">
          <div className="stat-card">
            <div className="stat-icon purple"><CalendarDays /></div>
            <span>Today's date</span>
            <h2>
              {new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric"
              })}
            </h2>
            <small>Your local date</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue"><Clock /></div>
            <span>Current time</span>
            <h2>
              {new Date().toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit"
              })}
            </h2>
            <small>Local time</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon green"><Sparkles /></div>
            <span>Saved events</span>
            <h2>{events.length}</h2>
            <small>Stored in your database</small>
          </div>
        </section>

        <UpcomingEvents events={events} />
      <Calendar />

        <section className="event-manager" id="events">
          <div className="panel-heading">
            <div>
              <h2>Event Manager</h2>
              <p>Create and manage your scheduled events.</p>
            </div>

            <button className="event-refresh" onClick={fetchEvents}>
              <RefreshCw size={16} /> Refresh
            </button>
          </div>

          <form className="event-form" onSubmit={createEvent}>
            <input
              value={eventTitle}
              onChange={e => setEventTitle(e.target.value)}
              placeholder="Event title"
              maxLength={200}
              required
            />

            <input
              value={eventDescription}
              onChange={e => setEventDescription(e.target.value)}
              placeholder="Description (optional)"
            />

            <label>Event date and time</label>

            <input
              type="datetime-local"
              value={eventDateTime}
              onChange={e => setEventDateTime(e.target.value)}
              required
            />

            <button type="submit" disabled={eventLoading}>
              <Plus size={17} />
              {eventLoading ? "Saving..." : editingEventId !== null ? "Update Event" : "Create Event"}
            </button>
          </form>

          {eventMessage && (
            <p className="event-message">{eventMessage}</p>
          )}

          <div className="event-list">
            <h3>Your Events ({events.length})</h3>

            {events.length === 0 ? (
              <p className="empty-events">
                No events yet. Create your first event above!
              </p>
            ) : (
              events.map(event => (
                <div className="saved-event" key={event.id}>
                  <div className="saved-event-icon">
                    <CalendarDays />
                  </div>

                  <div className="saved-event-details">
                    <strong>{event.title}</strong>
                    <small>{event.description || "No description"}</small>
                    <small>
                      {new Date(event.event_datetime).toLocaleString("en-IN")}
                    </small>
                  </div>

                  <button
                    className="edit-event"
                    onClick={() => editEvent(event)}
                    aria-label={`Edit ${event.title}`}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-event"
                    onClick={() => deleteEvent(event.id)}
                    aria-label={`Delete ${event.title}`}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="bottom-section">
          <div className="panel">
            <div className="panel-heading">
              <div>
                <h2>Quick date ideas</h2>
                <p>Explore what you can ask DateFlow.</p>
              </div>
            </div>

            {[
              ["Tomorrow at 9 AM", "Schedule a morning task"],
              ["In 2 weeks", "Calculate a future deadline"],
              ["Next Friday", "Find the upcoming Friday"],
              ["December 25", "Interpret a specific date"]
            ].map(([title, description]) => (
              <button
                className="idea"
                key={title}
                onClick={() => setQuery(title)}
              >
                <CalendarDays />
                <div>
                  <strong>{title}</strong>
                  <small>{description}</small>
                </div>
                <ArrowRight />
              </button>
            ))}
          </div>

          <div className="panel info-panel">
            <div className="heading-icon"><Sparkles /></div>
            <h2>Time made simpler.</h2>
            <p>
              No complicated date pickers. Describe when something happens,
              and DateFlow translates your words into dates.
            </p>
            <div className="info-tag">
              Powered by Natural Language Processing
            </div>
          </div>
        </section>

        <footer>
          © 2026 DateFlow · Natural Language Date Dashboard
        </footer>
      </main>
    </div>
  );
}

export default App;
