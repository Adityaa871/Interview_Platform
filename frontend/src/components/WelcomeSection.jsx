import { useUser } from "@clerk/clerk-react";
import { Plus, ArrowUpRight } from "lucide-react";
import { Link } from "react-router";

export default function WelcomeSection({ onCreateSession }) {
  const { user } = useUser();
  return (
    <section className="desk-heading">
      <div>
        <p className="eyebrow"><span className="signal" /> Interview workspace</p>
        <h1>Welcome back{user?.firstName ? ", " + user.firstName : ""}.</h1>
        <p>Host an interview, join an open room, or practice a problem.</p>
      </div>
      <div className="desk-actions">
        <Link className="btn btn-outline" to="/problems">Practice <ArrowUpRight size={15} /></Link>
        <button className="btn btn-primary" onClick={onCreateSession}><Plus size={17} /> Create session</button>
      </div>
    </section>
  );
}
