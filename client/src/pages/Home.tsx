import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import QuoteCard from "../components/QuoteCard";
import { cmQuotes } from "../data/cmQuotes";
import { loadJSON, saveJSON } from "../lib/storage";

function pickRandomQuote() {
  const idx = Math.floor(Math.random() * cmQuotes.length);
  return cmQuotes[idx];
}

export default function Home() {
  const quote = useMemo(() => pickRandomQuote(), []);

  const STORAGE_SUBJECTS_KEY = "atmosphera.subjects.v1";
  const DEFAULT_SUBJECTS = [
    "Bible",
    "Math",
    "Reading",
    "Writing",
    "History",
    "Geography",
    "Science",
    "Nature Study",
    "Art",
    "Music",
  ];

  const colors = ["#FADBD8", "#E6E0FF", "#DFF3E4", "#FFF3D9", "#FDE7F0", "#E6F7FF"];

  const [subjects, setSubjects] = useState<string[]>(() => loadJSON(STORAGE_SUBJECTS_KEY, DEFAULT_SUBJECTS));

  useEffect(() => {
    saveJSON(STORAGE_SUBJECTS_KEY, subjects);
  }, [subjects]);

  const addSubject = () => {
    const name = prompt("New subject name?");
    if (!name) return;
    const s = name.trim();
    if (!s) return;
    if (subjects.includes(s)) return;
    setSubjects([...subjects, s]);
  };

  const resetDefaults = () => {
    if (!confirm("Reset subjects to defaults? This will replace your current list.")) return;
    setSubjects(DEFAULT_SUBJECTS);
  };

  return (
    <div className="home-root" role="main">
      {/* Top header / nav */}
      <header className="site-header" aria-label="Top navigation">
        <div className="site-title">
          <div className="site-mark" aria-hidden> L </div>
          <div>
            <div className="page-title" style={{ fontSize: 22 }}>The Living Planner</div>
            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Class planning + portfolio</div>
          </div>
        </div>

        <nav className="main-nav" aria-label="Main navigation">
          <Link href="/weekly">Weekly Plan</Link>
          <Link href="/books">Living Books</Link>
          <Link href="/spine">Spine Books</Link>
          <Link href="/nature">Nature Study</Link>
          <Link href="/habits">Habits & Character</Link>
          <Link href="/subjects" className="active">Subjects</Link>
        </nav>
      </header>

      {/* Quote */}
      <div className="quote-wrap">
        <QuoteCard text={quote.text} source={quote.source} />
      </div>

      {/* Subjects header + actions */}
      <div className="subjects-header">
        <h2 style={{ margin: 0, fontSize: 22 }}>Subjects</h2>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={addSubject} className="btn primary" aria-label="Add subject">+ Add Subject</button>
          <button onClick={resetDefaults} className="btn secondary" aria-label="Reset subjects to defaults">Reset Defaults</button>
        </div>
      </div>

      {/* Subjects row (scrollable) */}
      <div className="subjects-row" role="list" aria-label="Subjects list">
        {subjects.map((s, i) => (
          <div key={s} className="subject-card" role="listitem" aria-label={s}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontWeight: 700 }}>{s}</div>
              <div className="chip" style={{ background: colors[i % colors.length] }} aria-hidden />
            </div>
            <div style={{ color: "var(--text-muted)", fontSize: 13 }}>
              <button className="btn-ghost" aria-label={`Edit ${s}`}>edit</button> · <button className="btn-ghost" aria-label={`Delete ${s}`}>delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
