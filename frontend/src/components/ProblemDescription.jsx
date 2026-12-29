import { getDifficultyBadgeClass } from "../lib/utils";

export default function ProblemDescription({ problem, currentProblemId, onProblemChange, allProblems }) {
  return (
    <section className="problem-pane h-full overflow-y-auto bg-[#111] p-5 lg:p-7">
      <label className="text-sm text-base-content/70 block mb-5">
        Switch problem
        <select className="select select-sm w-full mt-2" value={currentProblemId} onChange={e => onProblemChange(e.target.value)}>
          {allProblems.map(p => <option key={p.id} value={p.id}>{p.title} ({p.difficulty})</option>)}
        </select>
      </label>
      <header className="mb-5">
        <span className={"badge " + getDifficultyBadgeClass(problem.difficulty)}>{problem.difficulty}</span>
        <h1 className="text-3xl font-semibold tracking-tight mt-3">{problem.title}</h1>
        <p className="text-base-content/70 text-sm mt-1">{problem.category}</p>
      </header>
      <article>
        <h2>Description</h2>
        <p className="text-sm leading-relaxed">{problem.description.text}</p>
        {problem.description.notes.map(note => <p key={note} className="mt-2 text-sm leading-relaxed">{note}</p>)}
      </article>
      <article>
        <h2>Examples</h2>
        {problem.examples.map((example, index) => <div key={example.input} className="mb-3 rounded-lg border border-base-300 bg-[#181615] p-3">
          <h3 className="text-xs mb-2 font-semibold">Example {index + 1}</h3>
          <pre className="text-xs"><span className="text-primary">Input </span>{example.input}{"\n"}<span className="text-primary">Output </span>{example.output}</pre>
          {example.explanation && <p className="mt-2 text-xs text-base-content/75">{example.explanation}</p>}
        </div>)}
      </article>
      <article>
        <h2>Constraints</h2>
        <ul className="list-disc pl-5 space-y-1 text-sm">{problem.constraints.map(constraint => <li key={constraint}><code>{constraint}</code></li>)}</ul>
      </article>
    </section>
  );
}
