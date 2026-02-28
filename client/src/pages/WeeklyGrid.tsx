import { useEffect, useMemo, useRef, useState } from "react";
// QuoteCard removed from this page
import ItemBadge from "../components/ItemBadge";
// quotes removed from this page
import { loadJSON, saveJSON } from "../lib/storage";

const STORAGE_GRID_KEY = "atmosphera.WeeklyGrid.v1";
const STORAGE_SUBJECTS_KEY = "atmosphera.subjects.v1";



const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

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
] as const;

const ITEM_TYPES = [
  "lesson",
  "video",
  "reading",
  "nature study",
  "narration",
  "copywork",
  "writing",
] as const;

type ItemType = (typeof ITEM_TYPES)[number];

type CellItem = {
  id: string;
  type: ItemType;
  title: string;
};

type GridData = Record<string, CellItem[]>; // key = `${day}__${subject}`

function randomId() {
  return Math.random().toString(36).slice(2, 10);
}

export default function WeeklyGrid() {
const [subjects, setSubjects] = useState<string[]>(
  () => loadJSON(STORAGE_SUBJECTS_KEY, [...DEFAULT_SUBJECTS])
);

const [grid, setGrid] = useState<GridData>(
  () => loadJSON(STORAGE_GRID_KEY, {})
);

useEffect(() => {
  saveJSON(STORAGE_SUBJECTS_KEY, subjects);
}, [subjects]);

useEffect(() => {
  saveJSON(STORAGE_GRID_KEY, grid);
}, [grid]);

// debug: log grid changes
useEffect(() => {
  console.log("WeeklyGrid.grid changed", grid);
}, [grid]);



  // (quotes removed from this page)

  const [modalOpen, setModalOpen] = useState(false);
  const [activeDay, setActiveDay] = useState<(typeof DAYS)[number] | null>(null);
  const [activeSubject, setActiveSubject] = useState<string>("");

  const [quickMode, setQuickMode] = useState(false);
  const [quickDay, setQuickDay] = useState<(typeof DAYS)[number] | null>(DAYS[0]);
  const [quickSubject, setQuickSubject] = useState<string>(
    subjects.length > 0 ? subjects[0] : ""
  );

  const [isMobile, setIsMobile] = useState<boolean>(false);

  const [newType, setNewType] = useState<ItemType>("lesson");
  const [newTitle, setNewTitle] = useState("");
  const addInputRef = useRef<HTMLInputElement | null>(null);
  const lastActiveRef = useRef<HTMLElement | null>(null);

  // focus modal input when it opens
  useEffect(() => {
    if (modalOpen) {
      setTimeout(() => addInputRef.current?.focus(), 50);
    }
  }, [modalOpen]);

  const keyFor = (day: string, subject: string) => `${day}__${subject}`;

  const openCell = (day: (typeof DAYS)[number], subject: string) => {
    setQuickMode(false);
    setActiveDay(day);
    setActiveSubject(subject);
    setNewType("lesson");
    setNewTitle("");
    // record last focused element and open modal
    lastActiveRef.current = document.activeElement as HTMLElement | null;
    setModalOpen(true);
  };

  const itemsForActive = () => {
    const day = activeDay ?? quickDay;
    const subject = activeSubject ?? quickSubject;
    if (!day || !subject) return [];
    return grid[keyFor(day, subject)] ?? [];
  };

  const addItem = () => {
    const day = activeDay ?? quickDay;
    const subject = activeSubject ?? quickSubject;
    if (!day || !subject) return;
    if (!newTitle.trim()) return;

    const k = keyFor(day, subject);
    console.log("WeeklyGrid.addItem", { day, subject, newTitle, key: k });
    setGrid((prev) => {
      const current = prev[k] ?? [];
      return {
        ...prev,
        [k]: [...current, { id: randomId(), type: newType, title: newTitle.trim() }],
      };
    });

    setModalOpen(false);
    setQuickMode(false);
    // restore focus to last active element
    setTimeout(() => lastActiveRef.current?.focus(), 0);
  };


  const deleteItem = (id: string) => {
  const day = activeDay ?? quickDay;
  const subject = activeSubject ?? quickSubject;
  if (!day || !subject) return;
  const k = keyFor(day, subject);

  console.log("WeeklyGrid.deleteItem", { id, day, subject, key: k });

  setGrid((prev) => {
    const current = prev[k] ?? [];
    return { ...prev, [k]: current.filter((x) => x.id !== id) };
  });
};

  const ACTION_TYPES: { key: ItemType | "timeline"; label: string }[] = [
    { key: "reading", label: "Add Reading" },
    { key: "lesson", label: "Add Timeline Event" },
    { key: "video", label: "Add Video" },
  ];


  const addSubject = () => {
    const name = prompt("New subject name?");
    if (!name) return;
    const s = name.trim();
    if (!s) return;
    if (subjects.includes(s)) return;
    setSubjects([...subjects, s]);
  };

  return (
    <div className="page-root">
      {/* Quote removed */}

      {/* Header */}
      <div className="page-header">
        <h1 className="page-title" style={{ margin: 0, fontSize: "3.6rem", letterSpacing: -1 }}>Weekly Planner</h1>
        <button onClick={addSubject} className="btn primary add-subject" aria-label="Add subject">+ Add subject</button>
      </div>

      {/* Grid */}
      <div className="grid-wrap">
        {/* Action buttons (mobile style) */}
            <div className="action-bar">
          {ACTION_TYPES.map((a) => (
            <button
              key={a.label}
              onClick={() => {
                const t = a.key === "timeline" ? "lesson" : (a.key as ItemType);
                setNewType(t);
                setQuickMode(true);
                setQuickDay(DAYS[0]);
                setQuickSubject(subjects[0] ?? "");
                setActiveDay(null);
                setActiveSubject("");
                setNewTitle("");
                setModalOpen(true);
              }}
              className={(a.key === "video" ? "action-purple" : a.key === "reading" ? "action-green" : "action-amber") + " action-btn"}
            >
              {a.label}
            </button>
          ))}
        </div>

        {isMobile ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {subjects.map((subject) => (
              <div key={subject} className="mobile-subject">
                <div style={{ fontWeight: 600, marginBottom: 8 }}>{subject}</div>
                <div className="mobile-days">
                  {DAYS.map((day) => {
                    const k = keyFor(day, subject);
                    const items = grid[k] ?? [];
                    return (
                      <div
                        key={k}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') openCell(day, subject); }}
                        onClick={() => openCell(day, subject)}
                        className="mobile-day focusable"
                        aria-label={`${subject} ${day} cell`}
                      >
                        <div className="day-label">{day}</div>
                        {items.length === 0 ? (
                          <div className="empty">+ add</div>
                        ) : (
                          <div className="items">
                            {items.slice(0, 2).map((it) => (
                              <div key={it.id} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                                <ItemBadge type={it.type}>{it.type}</ItemBadge>
                                <div className="item-title">{it.title}</div>
                              </div>
                            ))}
                            {items.length > 2 && (
                              <div style={{ fontSize: 12, color: "rgba(59,79,64,0.65)" }}>+{items.length - 2} more…</div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <table className="week-table" aria-label="Weekly planner grid">
            <thead>
              <tr>
                <th className="subject-col">Subject</th>
                {DAYS.map((d) => (
                  <th key={d}>{d}</th>
                ))}
              </tr>
            </thead>

            <tbody>
              {subjects.map((subject) => (
                <tr key={subject}>
                  <td style={{ fontWeight: 600 }}>{subject}</td>

                  {DAYS.map((day) => {
                    const k = keyFor(day, subject);
                    const items = grid[k] ?? [];
                    return (
                      <td
                        key={k}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') openCell(day, subject); }}
                        onClick={() => openCell(day, subject)}
                        className="table-cell focusable"
                        aria-label={`${subject} ${day} cell`}
                      > 
                        {items.length === 0 ? (
                          <div className="empty">+ add</div>
                        ) : (
                          <div className="items">
                            {items.slice(0, 3).map((it) => (
                              <div key={it.id} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                                <ItemBadge type={it.type}>{it.type}</ItemBadge>
                                <div style={{ fontSize: 12, color: "var(--text)" }}>{it.title}</div>
                              </div>
                            ))}
                            {items.length > 3 && (
                              <div style={{ fontSize: 12, color: "rgba(59,79,64,0.65)" }}>
                                +{items.length - 3} more…
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="modal-title">
            {(() => {
              const modalDay = activeDay ?? quickDay;
              const modalSubject = activeSubject ?? quickSubject;
              return (
                <div className="modal-header">
                  <h2 id="modal-title" style={{ margin: 0 }}>
                    {modalSubject} • {modalDay}
                  </h2>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    {quickMode && (
                      <>
                        <select value={String(quickDay)} onChange={(e) => setQuickDay(e.target.value as (typeof DAYS)[number])}>
                          {DAYS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                        <select value={quickSubject} onChange={(e) => setQuickSubject(e.target.value)}>
                          {subjects.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </>
                    )}
                    <button className="modal-action secondary" onClick={() => setModalOpen(false)}>Close</button>
                  </div>
                </div>
              );
            })()}

            {/* Existing items */}
            <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
              {itemsForActive().length === 0 ? (
                <div style={{ color: "var(--text-muted)" }}>No items yet.</div>
              ) : (
                itemsForActive().map((it) => (
                  <div
                    key={it.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      border: "1px solid var(--border)",
                      borderRadius: 12,
                      padding: "10px 12px",
                      gap: 10,
                    }}
                  >
                    <div style={{ color: "var(--text)" }}>
                      <div style={{ fontSize: 12, color: "var(--text-muted)", textTransform: "capitalize" }}>{it.type}</div>
                      <div style={{ fontWeight: 600 }}>{it.title}</div>
                    </div>
                    <button className="modal-action secondary" onClick={() => deleteItem(it.id)} aria-label={`Delete ${it.title}`}>
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Add new */}
            <div className="modal-controls">
              <select value={newType} onChange={(e) => setNewType(e.target.value as ItemType)} aria-label="Item type">
                {ITEM_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

              <input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") addItem();
                }}
                placeholder="Title (e.g., 'Fractions lesson' or 'Read Chapter 3')"
                ref={addInputRef}
                aria-label="Item title"
              />

              <button className="modal-action primary" onClick={addItem}>Add</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
