from dataclasses import dataclass
from pathlib import Path
import shutil
from urllib.parse import urlparse

import fitz
import httpx
from bs4 import BeautifulSoup
from PIL import Image
import pytesseract


class DocumentLoadError(ValueError):
    """Raised when a knowledge source cannot be read safely."""


@dataclass(slots=True)
class ExtractedPage:
    text: str
    page_number: int | None = None
    section_title: str | None = None


def _clean_text(text: str) -> str:
    lines = [" ".join(line.split()) for line in text.splitlines()]
    return "\n".join(line for line in lines if line).strip()


def load_pdf(path: Path) -> list[ExtractedPage]:
    pages: list[ExtractedPage] = []

    try:
        document = fitz.open(path)
    except Exception as exc:
        raise DocumentLoadError("The PDF could not be opened.") from exc

    try:
        for page_index, page in enumerate(document):
            text = _clean_text(page.get_text("text"))
            if text:
                pages.append(
                    ExtractedPage(
                        text=text,
                        page_number=page_index + 1,
                        section_title=f"Page {page_index + 1}",
                    )
                )
    finally:
        document.close()

    if not pages:
        raise DocumentLoadError(
            "No searchable text was found in the PDF. Use OCR for scanned PDFs."
        )

    return pages


def load_text_file(path: Path) -> list[ExtractedPage]:
    try:
        text = path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        text = path.read_text(encoding="utf-8", errors="ignore")
    except OSError as exc:
        raise DocumentLoadError("The text file could not be read.") from exc

    text = _clean_text(text)

    if not text:
        raise DocumentLoadError("The text file is empty.")

    return [ExtractedPage(text=text, section_title=path.stem)]


def load_image_with_ocr(path: Path) -> list[ExtractedPage]:
    if shutil.which("tesseract") is None:
        raise DocumentLoadError(
            "Tesseract OCR is not installed or is not available in PATH."
        )

    try:
        image = Image.open(path)
        text = pytesseract.image_to_string(image)
    except Exception as exc:
        raise DocumentLoadError("OCR could not process this image.") from exc

    text = _clean_text(text)

    if not text:
        raise DocumentLoadError("OCR did not find readable text in the image.")

    return [ExtractedPage(text=text, section_title=f"OCR: {path.stem}")]


def load_website(url: str) -> tuple[str, list[ExtractedPage]]:
    parsed = urlparse(url)

    if parsed.scheme not in {"http", "https"}:
        raise DocumentLoadError("Only HTTP and HTTPS website URLs are supported.")

    try:
        response = httpx.get(
            url,
            timeout=30,
            follow_redirects=True,
            headers={"User-Agent": "LocalSupportAI/1.0"},
        )
        response.raise_for_status()
    except httpx.HTTPError as exc:
        raise DocumentLoadError("The website could not be downloaded.") from exc

    soup = BeautifulSoup(response.text, "html.parser")

    for element in soup(["script", "style", "nav", "footer", "noscript", "svg"]):
        element.decompose()

    title = _clean_text(soup.title.get_text(" ", strip=True)) if soup.title else parsed.netloc
    main = soup.find("main") or soup.find("article") or soup.body or soup
    text = _clean_text(main.get_text("\n", strip=True))

    if len(text) < 100:
        raise DocumentLoadError("The website did not contain enough readable text.")

    return title, [ExtractedPage(text=text, section_title=title)]


def load_local_document(path: Path) -> list[ExtractedPage]:
    suffix = path.suffix.lower()

    if suffix == ".pdf":
        return load_pdf(path)

    if suffix in {".txt", ".md"}:
        return load_text_file(path)

    if suffix in {".png", ".jpg", ".jpeg"}:
        return load_image_with_ocr(path)

    raise DocumentLoadError(f"Unsupported file type: {suffix or 'unknown'}")
