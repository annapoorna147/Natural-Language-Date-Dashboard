import { useState } from "react";
import axios from "axios";
import {
  CalendarDays,
  LayoutDashboard,
  Clock,
  Settings,
  Search,
  Sparkles,
  ArrowRight,
  CheckCircle2
} from "lucide-react";

function App() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const parseDate = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/v1/date/parse",
        { text: query }
      );

      if (response.data.success) setResult(response.data);
      else setError(response.data.message);
    } catch {
      setError("Cannot connect to the backend. Check that FastAPI is running.");
    } finally {
      setLoading(false);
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
            <div><strong>My Workspace</strong><small>Personal planner</small></div>
          </div>
        </div>
      </aside>

      <main className="main" id="dashboard">
        <header className="topbar">
          <div><span className="breadcrumb">Workspace /</span> Dashboard</div>
          <div className="timezone">🌏 Asia/Kolkata</div>
        </header>

        <section className="welcome">
          <div>
            <span className="eyebrow">YOUR INTELLIGENT DATE ASSISTANT</span>
            <h1>Plan your time,<br />naturally.</h1>
            <p>Turn everyday language into organized dates and schedules.</p>
          </div>
          <div className="welcome-icon"><CalendarDays size={65} /></div>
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
              <button key={item} onClick={() => setQuery(item)}>{item}</button>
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
            <h2>{new Date().toLocaleDateString("en-IN", {
              day: "numeric", month: "short", year: "numeric"
            })}</h2>
            <small>Your local date</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue"><Clock /></div>
            <span>Current time</span>
            <h2>{new Date().toLocaleTimeString("en-IN", {
              hour: "2-digit", minute: "2-digit"
            })}</h2>
            <small>Local time</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon green"><Sparkles /></div>
            <span>Date engine</span>
            <h2>Active</h2>
            <small>Natural language enabled</small>
          </div>
        </section>

        <section className="bottom-section">
          <div className="panel" id="events">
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
              <button className="idea" key={title} onClick={() => setQuery(title)}>
                <CalendarDays />
                <div><strong>{title}</strong><small>{description}</small></div>
                <ArrowRight />
              </button>
            ))}
          </div>

          <div className="panel info-panel">
            <div className="heading-icon"><Sparkles /></div>
            <h2>Time made simpler.</h2>
            <p>No complicated date pickers. Describe when something happens,
              and DateFlow translates your words into dates.</p>
            <div className="info-tag">Powered by Natural Language Processing</div>
          </div>
        </section>

        <footer>© 2026 DateFlow · Natural Language Date Dashboard</footer>
      </main>
    </div>
  );
}

export default App;
