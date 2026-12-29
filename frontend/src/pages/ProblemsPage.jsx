import { useState } from "react";
import { Link } from "react-router";
import { ArrowUpRight, Braces, Search } from "lucide-react";
import Navbar from "../components/Navbar";
import { PROBLEMS } from "../data/problems";
import { getDifficultyBadgeClass } from "../lib/utils";

const problems = Object.values(PROBLEMS);
const levels = ["All", "Easy", "Medium", "Hard"];

export default function ProblemsPage() {
  const [level, setLevel] = useState("All");
  const [query, setQuery] = useState("");
  const visible = problems.filter(problem => (level === "All" || problem.difficulty === level) &&
    (problem.title + " " + problem.category).toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <>
      <Navbar />
      <main className="shell desk-main">
        <header className="desk-heading"><div>
          <p className="eyebrow"><span className="signal" /> Solo practice</p>
          <h1>Problem library.</h1>
          <p>Pick a challenge and run your solution in JavaScript, Python, or Java.</p>
        </div></header>
        <div className="library-tools">
          <div className="filters" aria-label="Difficulty">
            {levels.map(item => <button key={item} className="filter" aria-pressed={level === item} onClick={() => setLevel(item)}>{item}</button>)}
          </div>
          <label className="library-search"><Search size={17} /><input type="search" aria-label="Search problems" placeholder="Search problems" value={query} onChange={e => setQuery(e.target.value)} /></label>
        </div>
        <section className="desk-section" aria-label="Search results">
          <header className="section-heading"><div><Braces size={18} /><h2>Challenges</h2></div><span aria-live="polite">{visible.length} results</span></header>
          {visible.length === 0 ? <p className="empty-state">No matching problems.</p> : <ul className="problem-list">
            {visible.map(problem => <li key={problem.id}><Link to={`/problem/${problem.id}`}>
              <div><strong>{problem.title}</strong><p>{problem.category}</p></div>
              <span className={"badge " + getDifficultyBadgeClass(problem.difficulty)}>{problem.difficulty}</span>
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link></li>)}
          </ul>}
        </section>
      </main>
    </>
  );
}
