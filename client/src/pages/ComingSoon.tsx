import { Link } from "wouter";

export default function ComingSoon({ title }: { title: string }) {
  const descriptions: Record<string, string> = {
    "Nature Study": "Observations, drawings, walks, and nature journal entries (coming next).",
    "Portfolio": "Keep samples of work: narrations, copywork, writing, projects (coming next).",
  };
  const description = descriptions[title];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link href="/" className="text-sm underline">
        ← Back to Home
      </Link>
      <h1 className="mt-4 text-2xl font-semibold page-title">{title}</h1>
      {description && (
        <div className="quote-calligraphy" style={{ fontSize: "1.1rem", marginTop: 6 }}>
          {description}
        </div>
      )}
      <p className="mt-2 text-gray-600">
        This page is coming next. For now, use Weekly Plan.
      </p>
    </div>
  );
}
