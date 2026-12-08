#
# This file is part of PKPDApp (https://github.com/pkpdapp-team/pkpdapp) which
# is released under the BSD 3-clause license. See accompanying LICENSE.md for
# copyright notice and full license details.
#
"""Turn a PDF or a web page into the chunks the chatbot's document search embeds.

Used by the upload of project documents and by `manage.py documents chunk`, so
both make the same chunks. docling is imported inside the functions, because
it is slow to import.
"""
from functools import lru_cache
from io import BytesIO
from pathlib import Path

from pkpdapp.utils.safe_fetch import is_pdf

TOKENIZER = "cl100k_base"  # the tokenizer of openai's embedding models
MAX_TOKENS = 1000


def make_converter(formulas: bool = False):
    from docling.datamodel.base_models import InputFormat
    from docling.datamodel.pipeline_options import PdfPipelineOptions
    from docling.document_converter import DocumentConverter, PdfFormatOption

    options = PdfPipelineOptions(
        do_ocr=False,  # reads only pdfs with a text layer
        do_formula_enrichment=formulas,
        queue_max_size=10,  # keeps big pdfs from filling the memory
    )
    return DocumentConverter(
        format_options={InputFormat.PDF: PdfFormatOption(pipeline_options=options)}
    )


def convert_to_json(converter, pdf: Path, json_path: Path) -> dict:
    """Convert a PDF and save the docling document as JSON.

    Returns the outcome: {"status": "ok" or "partial", "pages": n, "error": ...}.
    """
    from docling.datamodel.base_models import ConversionStatus

    result = converter.convert(pdf)
    # write then rename, so a half-written file never counts as done
    tmp_path = json_path.with_suffix(".json.tmp")
    result.document.save_as_json(tmp_path)
    tmp_path.rename(json_path)

    pages = result.document.num_pages()
    if result.status == ConversionStatus.PARTIAL_SUCCESS:
        errors = "; ".join(error.error_message for error in result.errors)
        return {"status": "partial", "pages": pages, "error": errors}
    return {"status": "ok", "pages": pages}


def load_docling_json(json_path: Path):
    from docling_core.types.doc import DoclingDocument

    return DoclingDocument.load_from_json(json_path)


def make_chunker():
    import tiktoken
    from docling_core.transforms.chunker.hybrid_chunker import HybridChunker
    from docling_core.transforms.chunker.tokenizer.openai import OpenAITokenizer

    encoding = tiktoken.get_encoding(TOKENIZER)
    tokenizer = OpenAITokenizer(tokenizer=encoding, max_tokens=MAX_TOKENS)
    return HybridChunker(tokenizer=tokenizer)


def chunk_document(
    chunker, doc, filename: str | None = None, name: str | None = None
) -> list[dict]:
    """The chunks of a docling document.

    `filename` is what the chunks refer to the document by; by default the
    name docling recorded when it converted the file. What gets embedded starts
    with the document's `name`, by default the file name without extension.
    """
    filename = filename or doc.origin.filename
    if name is None:
        name = Path(filename).stem if filename else doc.name
    chunks = []
    for index, chunk in enumerate(chunker.chunk(dl_doc=doc)):
        pages = {prov.page_no for item in chunk.meta.doc_items for prov in item.prov}
        text = f"{name}\n{chunker.contextualize(chunk=chunk)}"
        chunks.append(
            {
                "filename": filename,
                "chunk_index": index,
                "pages": sorted(pages),
                "headings": chunk.meta.headings or [],
                "text": text,
                "raw_text": chunk.text,
            }
        )
    return chunks


def chunk_pdf(path: Path, filename: str) -> list[dict]:
    """Convert and chunk a PDF. Slow: reads every page.

    `filename` is what the chunks refer to the PDF by, which can differ from
    the name of the file on disk.
    """
    result = make_converter().convert(path)
    return chunk_document(make_chunker(), result.document, filename=filename)


@lru_cache(maxsize=1)
def _html_converter():
    """The converter is slow to build, so it is built once."""
    from docling.datamodel.base_models import InputFormat
    from docling.document_converter import DocumentConverter

    return DocumentConverter(allowed_formats=[InputFormat.HTML])


def chunk_html(html: bytes, filename: str) -> list[dict]:
    """Convert and chunk a web page, saved as HTML.

    `filename` is what the chunks refer to the page by. A page has no pages, so
    the chunks' `pages` are empty.
    """
    from docling.datamodel.base_models import DocumentStream

    # a stream, so the name that is stored for the file does not matter
    stream = DocumentStream(name="page.html", stream=BytesIO(html))
    result = _html_converter().convert(stream)
    return chunk_document(
        make_chunker(), result.document, filename=filename, name=filename
    )


def chunk_file(path: Path, filename: str) -> list[dict]:
    """Chunk a stored document: a PDF, or a web page saved as HTML."""
    data = path.read_bytes()
    if is_pdf(data):
        return chunk_pdf(path, filename)
    return chunk_html(data, filename)
