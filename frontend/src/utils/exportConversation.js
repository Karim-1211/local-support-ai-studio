import { Document, Packer, Paragraph, TextRun, HeadingLevel } from "docx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";

function safeName(value = "conversation") {
  return value
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "-")
    .replace(/\s+/g, "-")
    .slice(0, 80) || "conversation";
}

function plainText(messages = []) {
  return messages
    .map((message) => {
      const speaker = message.role === "assistant" ? "LocalSupport AI" : "You";
      return `${speaker}\n${message.content || ""}`;
    })
    .join("\n\n");
}

function markdownText(title, messages = []) {
  const body = messages
    .map((message) => {
      const speaker = message.role === "assistant" ? "LocalSupport AI" : "You";
      return `## ${speaker}\n\n${message.content || ""}`;
    })
    .join("\n\n---\n\n");

  return `# ${title}\n\n${body}\n`;
}

function htmlText(title, messages = []) {
  const escape = (value = "") =>
    value
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");

  const body = messages
    .map((message) => {
      const speaker = message.role === "assistant" ? "LocalSupport AI" : "You";
      return `
        <section class="message ${message.role}">
          <h2>${escape(speaker)}</h2>
          <div>${escape(message.content || "").replaceAll("\n", "<br>")}</div>
        </section>
      `;
    })
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escape(title)}</title>
  <style>
    body{font-family:Arial,sans-serif;max-width:900px;margin:40px auto;padding:0 24px;color:#172033}
    h1{border-bottom:2px solid #4263eb;padding-bottom:12px}
    .message{margin:24px 0;padding:18px;border:1px solid #dce3f0;border-radius:12px}
    .assistant{background:#f6f8ff}.user{background:#f8fbff}
    h2{font-size:16px;margin:0 0 10px;color:#304eb5}
  </style>
</head>
<body>
  <h1>${escape(title)}</h1>
  ${body}
</body>
</html>`;
}

function downloadBlob(content, mimeType, filename) {
  saveAs(new Blob([content], { type: mimeType }), filename);
}

export function exportConversationTxt(title, messages) {
  downloadBlob(
    plainText(messages),
    "text/plain;charset=utf-8",
    `${safeName(title)}.txt`,
  );
}

export function exportConversationMarkdown(title, messages) {
  downloadBlob(
    markdownText(title, messages),
    "text/markdown;charset=utf-8",
    `${safeName(title)}.md`,
  );
}

export function exportConversationHtml(title, messages) {
  downloadBlob(
    htmlText(title, messages),
    "text/html;charset=utf-8",
    `${safeName(title)}.html`,
  );
}

export async function exportConversationDocx(title, messages) {
  const children = [
    new Paragraph({
      text: title,
      heading: HeadingLevel.TITLE,
    }),
  ];

  for (const message of messages) {
    const speaker = message.role === "assistant" ? "LocalSupport AI" : "You";

    children.push(
      new Paragraph({
        children: [new TextRun({ text: speaker, bold: true, size: 26 })],
        spacing: { before: 260, after: 100 },
      }),
    );

    for (const line of (message.content || "").split("\n")) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: line || " ", size: 22 })],
          spacing: { after: 70 },
        }),
      );
    }
  }

  const document = new Document({
    sections: [{ children }],
  });

  const blob = await Packer.toBlob(document);
  saveAs(blob, `${safeName(title)}.docx`);
}

export function exportConversationPdf(title, messages) {
  const pdf = new jsPDF({
    unit: "pt",
    format: "a4",
  });

  const margin = 46;
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const textWidth = pageWidth - margin * 2;
  let y = 52;

  function ensureSpace(required = 30) {
    if (y + required > pageHeight - 46) {
      pdf.addPage();
      y = 52;
    }
  }

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(18);
  pdf.text(title, margin, y);
  y += 30;

  for (const message of messages) {
    const speaker = message.role === "assistant" ? "LocalSupport AI" : "You";

    ensureSpace(42);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(12);
    pdf.text(speaker, margin, y);
    y += 18;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10.5);

    const lines = pdf.splitTextToSize(message.content || "", textWidth);

    for (const line of lines) {
      ensureSpace(16);
      pdf.text(line, margin, y);
      y += 14;
    }

    y += 14;
  }

  pdf.save(`${safeName(title)}.pdf`);
}
