import { CalendarDays, Clock, AlertCircle, ArrowRight } from "lucide-react";

function UpcomingEvents({ events = [] }) {
  const now = new Date();

  const upcomingEvents = events
    .filter((event) => new Date(event.event_datetime) > now)
    .sort(
      (a, b) =>
        new Date(a.event_datetime) - new Date(b.event_datetime)
    );

  const todayEvents = events.filter((event) => {
    const eventDate = new Date(event.event_datetime);

    return (
      eventDate.getDate() === now.getDate() &&
      eventDate.getMonth() === now.getMonth() &&
      eventDate.getFullYear() === now.getFullYear()
    );
  });

  const pastEvents = events.filter(
    (event) => new Date(event.event_datetime) < now
  );

  const formatCountdown = (date) => {
    const difference = date.getTime() - now.getTime();

    if (difference <= 0) return "Past event";

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor(
      (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
    );

    if (days > 0) return `In ${days} day${days > 1 ? "s" : ""}`;
    if (hours > 0) return `In ${hours} hour${hours > 1 ? "s" : ""}`;

    return "Starting soon";
  };

  return (
    <section className="upcoming-dashboard" id="upcoming">
      <div className="upcoming-heading">
        <div>
          <span className="eyebrow">YOUR SCHEDULE OVERVIEW</span>
          <h2>Upcoming Events</h2>
          <p>Stay on top of your schedule and deadlines.</p>
        </div>
      </div>

      <div className="insights-grid">
        <div className="insight-card">
          <div className="insight-icon purple">
            <CalendarDays />
          </div>
          <span>Upcoming Events</span>
          <h3>{upcomingEvents.length}</h3>
          <small>Future scheduled events</small>
        </div>

        <div className="insight-card">
          <div className="insight-icon blue">
            <Clock />
          </div>
          <span>Today's Events</span>
          <h3>{todayEvents.length}</h3>
          <small>Events on today's date</small>
        </div>

        <div className="insight-card">
          <div className="insight-icon orange">
            <AlertCircle />
          </div>
          <span>Past Events</span>
          <h3>{pastEvents.length}</h3>
          <small>Events scheduled before now</small>
        </div>
      </div>

      <div className="upcoming-list-card">
        <div className="upcoming-list-heading">
          <div>
            <h3>Next on your schedule</h3>
            <p>Your nearest upcoming events.</p>
          </div>
          <a href="#events" className="view-all-events">
            Manage events <ArrowRight size={16} />
          </a>
        </div>

        {upcomingEvents.length === 0 ? (
          <p className="empty-events">
            No upcoming events. Add an event to your schedule!
          </p>
        ) : (
          <div className="upcoming-event-list">
            {upcomingEvents.slice(0, 5).map((event) => {
              const eventDate = new Date(event.event_datetime);

              return (
                <div className="upcoming-event-item" key={event.id}>
                  <div className="upcoming-event-date">
                    <strong>
                      {eventDate.toLocaleDateString("en-IN", {
                        day: "2-digit",
                      })}
                    </strong>
                    <span>
                      {eventDate.toLocaleDateString("en-IN", {
                        month: "short",
                      })}
                    </span>
                  </div>

                  <div className="upcoming-event-details">
                    <strong>{event.title}</strong>
                    <small>{event.description || "No description"}</small>
                    <span>
                      {eventDate.toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  <div className="event-countdown">
                    {formatCountdown(eventDate)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default UpcomingEvents;
