import { History, LoaderCircle } from "lucide-react";
import { getDifficultyBadgeClass } from "../lib/utils";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { sessionApi } from "../api/sessions";

function SessionRecordings({ sessionId }) {
  const [expanded, setExpanded] = useState(false);
  const { data, isFetching, isError, refetch } = useQuery({
    queryKey: ["recordings", sessionId],
    queryFn: () => sessionApi.getRecordings(sessionId),
    enabled: expanded,
  });

  return (
    <div>
      <button className="btn btn-ghost btn-sm" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        {expanded ? "Hide recordings" : "Show recordings"}
      </button>
      {expanded && (
        <div className="px-2 pb-2 text-sm space-y-1">
          {isFetching && <p role="status">Loading recordings...</p>}
          {isError && <p role="alert">Could not load recordings.</p>}
          {!isFetching && data?.length === 0 && <p>No recordings are available yet.</p>}
          {data?.map((recording) => (
            <a key={recording.session_id + recording.filename} className="link link-primary block"
              href={recording.url} target="_blank" rel="noopener noreferrer">
              {new Date(recording.start_time).toLocaleString()}
            </a>
          ))}
          <button className="btn btn-ghost btn-xs" disabled={isFetching} onClick={() => refetch()}>
            Refresh recordings
          </button>
        </div>
      )}
    </div>
  );
}

export default function RecentSessions({ sessions, isLoading, error }) {
  return (
    <section className="desk-section" aria-labelledby="history-title">
      <header className="section-heading"><div><History size={18} /><h2 id="history-title">Interview history</h2></div></header>
      {isLoading ? <p className="empty-state"><LoaderCircle className="animate-spin" size={18} /> Loading history...</p> :
        error ? <p role="alert" className="empty-state">Could not load interview history.</p> :
        !sessions.length ? <p className="empty-state">Completed interviews and their recordings appear here.</p> :
        <ul className="history-list">
          {sessions.map(session => <li key={session._id}>
            <div className="history-meta"><strong>{session.problem}</strong><span className={"badge " + getDifficultyBadgeClass(session.difficulty)}>{session.difficulty}</span></div>
            <p>{formatDistanceToNow(new Date(session.updatedAt), { addSuffix: true })} &middot; {session.participant ? "2 participants" : "1 participant"}</p>
            <SessionRecordings sessionId={session._id} />
          </li>)}
        </ul>}
    </section>
  );
}
