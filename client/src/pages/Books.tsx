import { useEffect, useRef, useState } from "react";
import { loadJSON, saveJSON } from "../lib/storage";
// Quotes removed from this page

type Book = {
  id: string;
  title: string;
  author?: string;
  notes?: string;
  coverUrl?: string;
  subject?: string;
  subtopic?: string;
};

function randomId() {
  return Math.random().toString(36).slice(2, 10);
}

function parseCSV(text: string): Book[] {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) return [];

  const first = lines[0].split(",").map(h => h.toLowerCase());
  const hasHeaders = first.some(h => /title|author/.test(h));
  const rows = hasHeaders ? lines.slice(1) : lines;

  return rows.map((r) => {
    const cols = r.split(",").map(c => c.trim());
    if (hasHeaders) {
      const hdrs = first;
      const obj: any = { id: randomId() };
      hdrs.forEach((h, i) => {
        if (/title/.test(h)) obj.title = cols[i] ?? "";
        if (/author/.test(h)) obj.author = cols[i] ?? "";
        if (/cover|image/.test(h)) obj.coverUrl = cols[i] ?? undefined;
        if (/subtopic/.test(h)) obj.subtopic = cols[i] ?? undefined;
      });
      if (!obj.title) obj.title = cols[0] ?? "";
      return obj as Book;
    }
    // fallback: title,author
    return { id: randomId(), title: cols[0] ?? "", author: cols[1] ?? "", coverUrl: cols[2] ?? undefined, subtopic: cols[3] ?? undefined } as Book;
  });
}

export default function Books() {
  const STORAGE_KEY = "atmosphera.books.v1";
  const SUBJECTS_KEY = "atmosphera.subjects.v1";
  // load subjects from storage to allow grouping
  const [subjects, setSubjects] = useState<string[]>(() => loadJSON(SUBJECTS_KEY, [] as string[]));
  const [books, setBooks] = useState<Book[]>(() => loadJSON(STORAGE_KEY, [] as Book[]));

  useEffect(() => {
    saveJSON(STORAGE_KEY, books);
  }, [books]);

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [subject, setSubject] = useState<string>(subjects[0] ?? "");
  const [subtopic, setSubtopic] = useState<string>("");
  const [subtopicFilter, setSubtopicFilter] = useState<string>("");
  const [subjectFilters, setSubjectFilters] = useState<Record<string, string>>({});

  const addBook = () => {
    const t = title.trim();
    if (!t) return;
    setBooks([...books, { id: randomId(), title: t, author: author.trim(), coverUrl: undefined, subject: subject ?? undefined, subtopic: subtopic || undefined }]);
    setTitle("");
    setAuthor("");
    
  };

  const removeBook = (id: string) => setBooks(books.filter(b => b.id !== id));

  const importCSV = async (text: string) => {
    const parsed = parseCSV(text);
    if (parsed.length === 0) return;
    // if parsed items have no subject/subtopic, tag them with current selections
    const annotated = parsed.map((p) => ({ ...p, id: p.id ?? randomId(), subject: p.subject ?? subject, subtopic: p.subtopic ?? subtopic }));
    setBooks((prev) => [...prev, ...annotated]);

    // No automatic cover fetching — covers are disabled in this build.
  };

  // Cover lookup functions removed — this build does not perform external image lookups.

  const onFile = (f?: File) => {
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const txt = String(reader.result ?? "");
      importCSV(txt);
    };
    reader.readAsText(f);
  };

  function SubtopicFilter({ books, value, onChange }: { books: Book[]; value: string; onChange: (v: string) => void }) {
    const subtopics = Array.from(new Set(books.map(b => b.subtopic || 'General')));
    if (subtopics.length <= 1) return <div style={{ color: 'var(--muted-olive)', fontSize: 13 }}> </div>;
    return (
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label="Filter subtopic">
        <option value="">All</option>
        {subtopics.map((st) => (
          <option key={st} value={st}>{st}</option>
        ))}
      </select>
    );
  }

  // Quotes removed from this page

  return (
    <div className="page-root">
      <div className="page-header">
        <h1 className="page-title" style={{ margin: 0 }}>Living Books</h1>
      </div>

      {/* Quote removed */}

      <section style={{ marginTop: 18 }}>
        <h2>My Books</h2>

        <div style={{ display: 'flex', gap: 8, marginTop: 8, marginBottom: 8, alignItems: 'center' }}>
          <select value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Book subject">
            {subjects.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
            <option value="">Uncategorized</option>
          </select>
          <input placeholder="Subtopic (optional)" value={subtopic} onChange={(e) => setSubtopic(e.target.value)} aria-label="Book subtopic" onKeyDown={(e) => { if (e.key === 'Enter') addBook(); }} />
          <input
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-label="Book title"
            onKeyDown={(e) => { if (e.key === 'Enter') addBook(); }}
          />
          <input
            placeholder="Author"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            aria-label="Book author"
            onKeyDown={(e) => { if (e.key === 'Enter') addBook(); }}
          />
          {/* cover/fetch UI removed */}
          <button className="btn primary" onClick={addBook}>Add</button>
        </div>
        {/* cover preview removed */}

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
          <label style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
            <input type="file" accept=".csv,text/csv" onChange={(e) => onFile(e.target.files?.[0])} />
            <span className="sr-only">Import CSV</span>
          </label>
          <div style={{ color: 'var(--muted-olive)' }}>Or paste lines (title,author) below:</div>
        </div>

        <textarea placeholder={"Title,Author\nLittle House on the Prairie,Laura Ingalls Wilder"} rows={4} style={{ width: '100%', borderRadius: 8, padding: 8 }} onBlur={(e) => { if (e.target.value.trim()) { importCSV(e.target.value); e.target.value = ''; } }} />

        <div style={{ marginTop: 18 }}>
          {subjects.concat(['Uncategorized']).map((s) => {
            const subjectKey = s || 'Uncategorized';
            const subjectBooks = books.filter((b) => (b.subject || 'Uncategorized') === subjectKey);
            if (subjectBooks.length === 0) return null;

            // group by subtopic under this subject
            const bySubtopic = subjectBooks.reduce((acc: Record<string, Book[]>, b) => {
              const st = b.subtopic || 'General';
              if (!acc[st]) acc[st] = [];
              acc[st].push(b);
              return acc;
            }, {});

            return (
              <section key={s} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ margin: '8px 0' }}>{subjectKey}</h3>
                  {/* per-subject subtopic filter */}
                  <SubtopicFilter
                    books={subjectBooks}
                    value={(subjectFilters[subjectKey] ?? '')}
                    onChange={(v) => setSubjectFilters((prev) => ({ ...prev, [subjectKey]: v }))}
                  />
                </div>

                {Object.keys(bySubtopic)
                  .filter((st) => {
                    const filter = subjectFilters[subjectKey] ?? '';
                    if (!filter) return true;
                    return st === filter;
                  })
                  .map((st) => (
                    <div key={st} style={{ marginBottom: 8 }}>
                      <h4 style={{ margin: '6px 0', fontSize: '1rem', color: 'var(--muted-olive)' }}>{st}</h4>
                      <div className="subtopic-window">
                        {bySubtopic[st].map((b) => (
                          <div key={b.id} className="book-item">
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                              <div className="book-text">{b.title}{b.author ? `, ${b.author}` : ''}</div>
                            </div>
                            <div>
                              <button className="btn secondary" onClick={() => removeBook(b.id)}>Delete</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
              </section>
            );
          })}
        </div>
      </section>
    </div>
  );
}
