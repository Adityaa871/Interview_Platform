import { Link, NavLink, useMatch } from "react-router";
import { Braces, LayoutGrid, Layers3 } from "lucide-react";
import { UserButton } from "@clerk/clerk-react";

export function Brand() {
  return <Link to="/" className="brand" aria-label="CodeRound home"><span className="brand-mark"><Braces size={20} aria-hidden="true" /></span><span className="brand-wordmark">Code<span>Round</span></span></Link>;
}

export default function Navbar() {
  const inProblem = useMatch("/problem/:id");
  const inSession = useMatch("/session/:id");
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Brand />
        <nav className="site-nav" aria-label="Main navigation">
          <NavLink to="/dashboard" className={inSession ? "current" : undefined}><LayoutGrid size={16} aria-hidden="true" /><span>Workspace</span></NavLink>
          <NavLink to="/problems" className={inProblem ? "current" : undefined}><Layers3 size={16} aria-hidden="true" /><span>Problems</span></NavLink>
        </nav>
        <div className="account">
          <UserButton appearance={{
            variables: {
              colorBackground: "#161616",
              colorForeground: "#f5f3f0",
              colorMutedForeground: "#c2bdb9",
              colorNeutral: "#f5f3f0",
            },
            elements: {
              userButtonPopoverCard: { backgroundColor: "#161616", color: "#f5f3f0" },
              userPreviewMainIdentifier: { color: "#f5f3f0" },
              userPreviewSecondaryIdentifier: { color: "#c2bdb9" },
              userButtonPopoverActionButton: {
                color: "#f5f3f0",
                "&:hover": { backgroundColor: "#2c2725", color: "#ffffff" },
              },
              userButtonPopoverActionButtonIcon: { color: "#c2bdb9" },
            },
          }} />
        </div>
      </div>
    </header>
  );
}
