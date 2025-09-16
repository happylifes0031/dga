import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Msg = { role: "system" | "user" | "assistant"; content: string };

const defaultSystem =
  process.env.AI_SYSTEM_PROMPT ??
  "Je bent de AI-assistent van De Groene Appel (dietagenda). Antwoord in het Nederlands, kort en praktisch.";

// Pak het gewenste model uit env, val terug op llama3.1
const ENV_MODEL = process.env.AI_MODEL ?? "llama3.1";

// ---- call Ollama ----
async function callOllama(messages: Msg[], model = ENV_MODEL) {
  const payload = { model, stream: false, messages };

  const endpoints = [
    process.env.OLLAMA_BASE_URL
      ? `${process.env.OLLAMA_BASE_URL.replace(/\/+$/, "")}/api/chat`
      : null,
    "http://ollama:11434/api/chat",
    "http://localhost:11434/api/chat",
  ].filter(Boolean) as string[];

  let lastErr: any = null;
  for (const url of endpoints) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Ollama HTTP ${res.status}: ${text}`);
      }
      const data = await res.json();
      const content: string | undefined = data?.message?.content;
      if (!content) throw new Error("No content from Ollama");
      return content.trim();
    } catch (e) {
      lastErr = e;
      continue;
    }
  }
  throw new Error(`Cannot reach Ollama: ${lastErr?.message ?? String(lastErr)}`);
}

// ---- POST: accepteert JSON body (messages[]) of textvelden als fallback
async function parseBody(req: Request): Promise<any> {
  const ct = req.headers.get("content-type") || "";
  const raw = await req.text();
  if (!raw) return {};
  if (ct.includes("application/json")) {
    try {
      return JSON.parse(raw);
    } catch {}
  }
  if (ct.includes("application/x-www-form-urlencoded")) {
    const params = new URLSearchParams(raw);
    const obj: Record<string, any> = {};
    for (const [k, v] of params.entries()) obj[k] = v;
    if (typeof obj.messages === "string") {
      try {
        obj.messages = JSON.parse(obj.messages);
      } catch {}
    }
    return obj;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export async function POST(req: Request) {
  try {
    const body = await parseBody(req);

    let messages = (body?.messages as Msg[]) ?? [];
    const model = (body?.model as string) ?? ENV_MODEL;

    // Fallback: text prompt
    if (!Array.isArray(messages) || messages.length === 0) {
      const fallbackText =
        body?.m ?? body?.q ?? body?.text ?? body?.prompt ?? "";
      if (typeof fallbackText === "string" && fallbackText.trim()) {
        messages = [
          { role: "system", content: defaultSystem },
          { role: "user", content: fallbackText.trim() },
        ];
      }
    }

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Missing messages[]. Stuur bv. { messages: [{ role: 'user', content: 'Hallo' }] } of { text: 'Hallo' }",
        },
        { status: 400 }
      );
    }

    const output = await callOllama(messages, model);
    return NextResponse.json({ ok: true, model, output });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message ?? String(err) },
      { status: 500 }
    );
  }
}

// ---- GET: ?m=/ ?q=/ ?text=/ ?prompt=
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const q =
      url.searchParams.get("m") ||
      url.searchParams.get("q") ||
      url.searchParams.get("text") ||
      url.searchParams.get("prompt") ||
      "";
    const model = ENV_MODEL;

    if (!q.trim()) {
      return NextResponse.json(
        { ok: false, error: "Use ?m=... (or ?q=/ ?text=/ ?prompt=...)" },
        { status: 400 }
      );
    }

    const messages: Msg[] = [
      { role: "system", content: defaultSystem },
      { role: "user", content: q.trim() },
    ];

    const output = await callOllama(messages, model);
    return NextResponse.json({ ok: true, model, output });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message ?? String(err) },
      { status: 500 }
    );
  }
}
