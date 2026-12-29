import { Link } from "react-router";
import { ArrowUpRight, LoaderCircle, Radio } from "lucide-react";
import { getDifficultyBadgeClass } from "../lib/utils";

export default function ActiveSessions({ sessions, isLoading, isUserInSession, error }) {
  return (
    <section className="desk-section" aria-labelledby="rooms-title">
      <header className="section-heading"><div><Radio size={18} /><h2 id="rooms-title">Active rooms</h2></div><span>{sessions.length} listed</span></header>
      {isLoading ? <p className="empty-state"><LoaderCircle className="animate-spin" size={18} /> Loading rooms...</p> :
        error ? <p role="alert" className="empty-state">Could not load rooms.</p> :
        !sessions.length ? <p className="empty-state">No active rooms. Create one to start an interview.</p> :
        <ul className="room-list">
          {sessions.map(session => {
            const member = isUserInSession(session);
            return <li key={session._id}>
              <div className="room-name"><strong>{session.problem}</strong><span>{session.host?.name || "Interview host"}</span></div>
              <span className={"badge " + getDifficultyBadgeClass(session.difficulty)}>{session.difficulty}</span>
              <span className="room-count">{session.participant ? 2 : 1}/2</span>
              {session.participant && !member ? <span className="room-full">Full</span> :
                <Link to={`/session/${session._id}`} className="btn btn-outline btn-sm">{member ? "Rejoin" : "Join"} <ArrowUpRight size={14} /></Link>}
            </li>;
          })}
        </ul>}
    </section>
  );
}
