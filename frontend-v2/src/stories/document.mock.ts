import { http, HttpResponse, delay } from "msw";
import { DocumentRead } from "../app/backendApi";

export const documents: DocumentRead[] = [
  {
    id: 1,
    filename: "pk-guidelines.pdf",
    project: 57,
    created_at: "2025-06-01T09:00:00Z",
    status: "ready",
    error: "",
    chunk_count: 42,
    updated_at: "2025-06-01T09:05:00Z",
  },
  {
    id: 2,
    filename: "broken.pdf",
    project: 57,
    created_at: "2025-06-02T14:00:00Z",
    status: "failed",
    error: "Could not extract text",
    chunk_count: null,
    updated_at: null,
  },
  {
    id: 4,
    filename: "docs.example.com/guide/intro",
    project: 57,
    created_at: "2025-06-03T10:00:00Z",
    status: "ready",
    error: "",
    chunk_count: 8,
    source_url: "https://docs.example.com/guide/intro",
    updated_at: "2025-06-03T10:01:00Z",
  },
];

export const documentHandlers = [
  http.get("/api/documents/", async ({ request }) => {
    await delay();
    const projectId = new URL(request.url).searchParams.get("project_id");
    return HttpResponse.json(projectId ? documents : [], { status: 200 });
  }),
  http.delete("/api/documents/:id/", async () => {
    await delay();
    return new HttpResponse(null, { status: 204 });
  }),
  http.post("/api/documents/:id/refresh/", async ({ params }) => {
    await delay(250);
    const document = documents.find((d) => String(d.id) === params.id);
    return HttpResponse.json(
      { ...document, status: "processing" },
      { status: 200 },
    );
  }),
  http.post("/api/documents/", async () => {
    await delay();
    return HttpResponse.json(
      { ...documents[0], id: 3, filename: "new.pdf", status: "processing" },
      { status: 201 },
    );
  }),
];
