import {
  FileCode2,
  FileDown,
  FileText,
  FileType2,
  X,
} from "lucide-react";
import {
  exportConversationDocx,
  exportConversationHtml,
  exportConversationMarkdown,
  exportConversationPdf,
  exportConversationTxt,
} from "../utils/exportConversation";

export default function ExportMenu({
  title,
  messages,
  onClose,
}) {
  async function runExport(action) {
    await action(title, messages);
    onClose();
  }

  return (
    <div className="export-menu" role="dialog" aria-label="Export conversation">
      <div className="export-menu__header">
        <div>
          <strong>Export conversation</strong>
          <span>Choose a professional document format.</span>
        </div>

        <button
          className="icon-button"
          type="button"
          onClick={onClose}
          aria-label="Close export menu"
        >
          <X size={17} />
        </button>
      </div>

      <div className="export-menu__grid">
        <button type="button" onClick={() => runExport(exportConversationPdf)}>
          <FileDown size={19} />
          <span>
            <strong>PDF</strong>
            <small>Presentation-ready document</small>
          </span>
        </button>

        <button type="button" onClick={() => runExport(exportConversationDocx)}>
          <FileType2 size={19} />
          <span>
            <strong>Word</strong>
            <small>Editable DOCX document</small>
          </span>
        </button>

        <button type="button" onClick={() => runExport(exportConversationHtml)}>
          <FileCode2 size={19} />
          <span>
            <strong>HTML</strong>
            <small>Standalone web document</small>
          </span>
        </button>

        <button
          type="button"
          onClick={() => runExport(exportConversationMarkdown)}
        >
          <FileText size={19} />
          <span>
            <strong>Markdown</strong>
            <small>README-friendly format</small>
          </span>
        </button>

        <button type="button" onClick={() => runExport(exportConversationTxt)}>
          <FileText size={19} />
          <span>
            <strong>Plain text</strong>
            <small>Universal TXT format</small>
          </span>
        </button>
      </div>
    </div>
  );
}
