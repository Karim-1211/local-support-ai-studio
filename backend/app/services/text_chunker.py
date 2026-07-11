from dataclasses import dataclass

from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.core.config import settings
from app.services.document_loader import ExtractedPage


@dataclass(slots=True)
class PreparedChunk:
    content: str
    page_number: int | None
    section_title: str | None
    metadata: dict


def split_pages(pages: list[ExtractedPage]) -> list[PreparedChunk]:
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=settings.chunk_size,
        chunk_overlap=settings.chunk_overlap,
        separators=["\n\n", "\n", ". ", " ", ""],
        length_function=len,
    )

    prepared: list[PreparedChunk] = []

    for page in pages:
        chunks = splitter.split_text(page.text)

        for local_index, chunk in enumerate(chunks):
            clean_chunk = chunk.strip()

            if len(clean_chunk) < 40:
                continue

            prepared.append(
                PreparedChunk(
                    content=clean_chunk,
                    page_number=page.page_number,
                    section_title=page.section_title,
                    metadata={"local_chunk_index": local_index},
                )
            )

    return prepared
