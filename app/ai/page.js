"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./ai.module.css";

/** Type: { role: "user"|"assistant", content: string } */
export default function AiPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const listRef = useRef(null);
  const textareaRef = useRef(null);
  const abortRef = useRef(null);

  // Persistente chat
  useEffect(() => {
    try { const raw = localStorage.getItem("ga-ai-chat"); if (raw) setMessages(JSON.parse(raw)); } catch {}
  }, []);
  useEffect(() => {
    try { localStorage.setItem("ga-ai-chat", JSON.stringify(messages)); } catch {}
  }, [messages]);

  // Auto-scroll
  useEffect(() => { if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight; }, [messages, loading]);

  // Autosize textarea
  function autosize() {
    const el = textareaRef.current; if (!el) return;
    el.style.height = "0px"; el.style.height = Math.min(el.scrollHeight, 160) + "px";
  }
  useEffect(() => autosize(), [input]);

  // Versturen
  async function send() {
    const text = input.trim();
    if (!text || loading) return;

    const next = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
        signal: controller.signal,
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) throw new Error(data?.error || `HTTP ${res.status}`);
      setMessages((prev) => [...prev, { role: "assistant", content: data.output }]);
    } catch (e) {
      if (e.name === "AbortError") {
        setMessages((prev) => [...prev, { role: "assistant", content: "⏹️ Antwoord geannuleerd." }]);
      } else {
        setMessages((prev) => [...prev, { role: "assistant", content: `⚠️ Er ging iets mis: ${e?.message || String(e)}` }]);
      }
    } finally {
      setLoading(false);
      abortRef.current = null;
      autosize();
    }
  }

  // Enter = sturen, Shift+Enter = regel, Esc = stop
  function onKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
    else if (e.key === "Escape" && loading && abortRef.current) { abortRef.current.abort(); }
  }

  function clearChat() { setMessages([]); try { localStorage.removeItem("ga-ai-chat"); } catch {} }
  function stopNow() { if (loading && abortRef.current) abortRef.current.abort(); }

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.headerWrap}>
        <div className={styles.header}>
          <div className={styles.brand}>
            <div className={styles.logoCircle}>🍏</div>
            <div>
              <div className={styles.brandTitle}>De Groene Appel</div>
              <div className={styles.brandSub}>AI-assistent</div>
            </div>
          </div>
          <div className={styles.headerRight}>
            <button className={styles.ghostBtn} onClick={clearChat}>Leeg gesprek</button>
            {loading && <button className={styles.ghostBtn} onClick={stopNow}>Stop</button>}
          </div>
        </div>
      </div>

      {/* Chat */}
      <div ref={listRef} className={styles.chatBox}>
        {messages.length === 0 ? (
          <div className={styles.emptyState}>
            <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }}>Welkom 👋</div>
            <div style={{ color: "var(--ga-muted)" }}>
              Stel een vraag over afspraken, cliënten of algemene voedingsinfo.
            </div>
            <div className={styles.suggestions}>
              {[
                "Plan een intake voor Jansen volgende week woensdag.",
                "Maak een kort samenvattend consultbericht:",
                "Welke meetwaarden heb ik van cliënt X?",
              ].map((s, i) => (
                <button key={i} className={styles.suggestionChip} onClick={() => setInput(s)}>{s}</button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => <Bubble key={i} role={m.role} content={m.content} />)
        )}
        {loading && <TypingBubble />}
      </div>

      {/* Composer */}
      <div className={styles.composerBar}>
        <div className={styles.composer}>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e)=>setInput(e.target.value)}
            onKeyDown={onKeyDown}
            onInput={autosize}
            className={styles.textarea}
            placeholder="Typ je bericht…"
            rows={1}
          />
          <button onClick={send} disabled={loading || !input.trim()} className={styles.sendBtn}>
            {loading ? "Bezig…" : "Stuur"}
          </button>
        </div>
        <div className={styles.footerNote}>Lokaal model via Ollama — privacy-vriendelijk & snel.</div>
      </div>
    </div>
  );
}

/* ---- UI onderdelen ---- */

function Bubble({ role, content }) {
  const isUser = role === "user";
  return (
    <div className={`${styles.row} ${isUser ? styles.rowUser : styles.rowAssistant}`}>
      {!isUser && <div className={`${styles.avatar} ${styles.avatarAssistant}`}>🍏</div>}
      <div className={`${styles.bubble} ${isUser ? styles.user : styles.assistant}`}>{content}</div>
      {isUser && <div className={`${styles.avatar} ${styles.avatarUser}`}>U</div>}
    </div>
  );
}

function TypingBubble() {
  return (
    <div className={`${styles.row} ${styles.rowAssistant}`}>
      <div className={`${styles.avatar} ${styles.avatarAssistant}`}>🍏</div>
      <div className={`${styles.bubble} ${styles.assistant}`}>
        <span className={styles.dot} /><span className={styles.dot} style={{animationDelay:".12s"}} /><span className={styles.dot} style={{animationDelay:".24s"}} />
      </div>
    </div>
  );
}
