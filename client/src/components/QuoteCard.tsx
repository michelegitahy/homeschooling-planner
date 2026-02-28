type Props = { text: string; source?: string };

export default function QuoteCard({ text, source }: Props) {
  return (
    <div className="quote-card">
      <p className="quote-calligraphy">“{text}”</p>
      {source && <p className="quote-source">— {source}</p>}
    </div>
  );
}
