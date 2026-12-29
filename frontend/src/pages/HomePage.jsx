import { useRef } from "react";
import { SignInButton } from "@clerk/clerk-react";
import { ArrowRight, ArrowUpRight, Braces, Check, Play, Terminal, Video } from "lucide-react";
import { Brand } from "../components/Navbar";

const features = [
  [Video, "Interview rooms", "Meet face-to-face with video, screen sharing, and chat."],
  [Braces, "Shared editor", "Write and review the same code together in real time."],
  [Terminal, "Solo practice", "Run JavaScript, Python, and Java against example cases."],
];

function EditorPreview() {
  return (
    <div className="hero-visual" aria-label="Sample code editor and test output">
      <div className="sample-window">
        <div className="sample-title"><div className="window-dots"><i /><i /><i /></div><span>interview / two-sum</span><Braces size={15} /></div>
        <div className="sample-file"><span><i /> solution.js</span><span>JavaScript</span></div>
        <pre className="sample-code"><code><span className="code-muted">// Find two indices that sum to target</span>{"\n"}<em>function</em> <b>twoSum</b>(nums, target) {"{"}{"\n"}{"  "}<em>const</em> seen = <em>new</em> Map();{"\n"}{"  "}<em>for</em> (<em>const</em> [i, n] <em>of</em> nums.entries()) {"{"}{"\n"}{"    "}<em>if</em> (seen.has(target - n)) {"{"}{"\n"}{"      "}<em>return</em> [seen.get(target - n), i];{"\n"}{"    }\n    seen.set(n, i);\n  }\n}"}</code></pre>
        <div className="sample-output"><span><Terminal size={15} /> Output</span><span><Check size={15} /> 3 examples passed</span></div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const preview = useRef(null);
  return (
    <div className="landing">
      <header className="site-header">
        <div className="shell header-inner">
          <Brand />
          <div className="landing-nav">
            <a href="#features">Features</a>
            <SignInButton mode="modal"><button className="btn btn-outline btn-sm">Sign in <ArrowUpRight size={14} /></button></SignInButton>
          </div>
        </div>
      </header>

      <main>
        <section className="shell hero">
          <div className="hero-copy">
            <p className="eyebrow"><span className="signal" /> Technical interview workspace</p>
            <h1>Live interviews<span>.</span><br />Shared code<span>.</span></h1>
            <p className="hero-description">Practice on your own or run a live technical interview with a shared editor, video, and instant code execution.</p>
            <div className="hero-actions">
              <SignInButton mode="modal"><button className="btn btn-primary">Get started <ArrowRight size={17} /></button></SignInButton>
              <button className="btn btn-outline" onClick={() => preview.current?.showModal()}><Play size={15} /> Preview editor</button>
            </div>
          </div>

          <EditorPreview />
        </section>

        <section id="features" className="shell features">
          {features.map(([icon, title, description]) => {
            const Icon = icon;
            return <article key={title}><span className="feature-icon"><Icon size={19} /></span><h2>{title}</h2><p>{description}</p></article>;
          })}
        </section>
      </main>

      <footer className="shell site-footer"><Brand /><span>Technical interviews and coding practice</span></footer>

      <dialog ref={preview} className="modal" aria-label="Workspace preview">
        <div className="modal-box max-w-5xl">
          <h2 className="text-xl font-semibold mb-4">Workspace preview</h2>
          <EditorPreview />
          <form method="dialog" className="modal-action"><button className="btn btn-outline">Close</button></form>
        </div>
        <form method="dialog" className="modal-backdrop"><button aria-label="Close preview">Close</button></form>
      </dialog>
    </div>
  );
}
