# Documents for the chatbot's document search

Working folder for the document search data. Everything here except this README,
`.gitignore` and `pdfs/.gitkeep` is ignored by git, and the whole folder is
excluded from the Docker build.

| Folder | Contents |
| --- | --- |
| `pdfs/` | the source PDFs |
| `pages/` | the web pages fetched by `documents chunk --url`, and a `pages.json` listing their addresses |
| `urls.txt` | optional: the addresses of the pages to fetch, one per line |
| `docling/` | one docling JSON per PDF, made by `documents chunk` |
| `chunks.jsonl` | the chunks of all documents, made by `documents chunk` |

How to make the chunks and load them is described in the
[Document Search section of the production installation guide](../docs/installation-prod.md#document-search).
