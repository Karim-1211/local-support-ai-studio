import { FileText, Globe2 } from "lucide-react";

export default function CitationCard({ citation, index }) {
  const SourceIcon =
    citation.source_type === "website" ? Globe2 : FileText;

  const location = citation.page_number
    ? `Page ${citation.page_number}`
    : citation.section_title || "Source location unavailable";

  return (
    <article className="citation-card">
      <div className="citation-card__header">
        <span className="citation-card__index">{index + 1}</span>
        <SourceIcon size={16} />
        <strong title={citation.source_name}>
          {citation.source_name}
        </strong>
      </div>

      <div className="citation-card__meta">
        <span>{location}</span>
        <span>{Math.round(citation.similarity * 100)}% match</span>
      </div>

      <p>{citation.excerpt}</p>
    </article>
  );
}
