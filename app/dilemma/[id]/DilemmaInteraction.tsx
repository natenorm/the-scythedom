"use client";

import { useState } from "react";

interface Props {
  id: string;
}

export default function DilemmaInteraction({ id }: Props) {
  const [thoughts, setThoughts] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submittedThoughts, setSubmittedThoughts] = useState("");
  const [counter, setCounter] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    const trimmed = thoughts.trim();
    if (!trimmed) return;

    setSubmitted(true);
    setSubmittedThoughts(trimmed);
    setLoading(true);
    setError(null);
    setCounter("");
    setInvalid(false);

    try {
      const res = await fetch("/api/counter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, reasoning: trimmed }),
      });

      if (!res.ok || !res.body) {
        const msg = await res.text().catch(() => "");
        throw new Error(msg || `Request failed (${res.status})`);
      }

      if (res.headers.get("X-Counter-Status") === "invalid") {
        setInvalid(true);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      while (!done) {
        const { value, done: streamDone } = await reader.read();
        done = streamDone;
        if (value) {
          setCounter((prev) => prev + decoder.decode(value, { stream: true }));
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong generating the counterargument."
      );
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setSubmitted(false);
    setCounter("");
    setInvalid(false);
    setError(null);
    setLoading(false);
  }

  return (
    <div className="mt-5">
      {!submitted && (
        <>
          <label
            htmlFor="thoughts"
            className="mb-2 block text-sm font-medium text-parchment"
          >
            Do you think this is right or wrong? Share your thinking.
          </label>
          <textarea
            id="thoughts"
            value={thoughts}
            onChange={(e) => setThoughts(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") handleSubmit();
            }}
            rows={4}
            autoFocus
            placeholder="Explain what you think and why..."
            className="w-full resize-y rounded-lg border border-onyx-500 bg-onyx-800/80 p-3 text-sm text-parchment placeholder:text-mist/60 outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20"
          />

          <button
            onClick={handleSubmit}
            disabled={!thoughts.trim()}
            className="mt-4 w-full rounded-lg bg-gold px-4 py-3 font-semibold text-onyx-900 transition hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-40"
          >
            Submit
          </button>
        </>
      )}

      {submitted && (
        <div>
          <div className="mb-5">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.15em] text-mist">
              Your view
            </h3>
            <blockquote className="border-l-2 border-gold/50 pl-3 text-sm italic text-parchment/90">
              {submittedThoughts}
            </blockquote>
          </div>

          <div className="rounded-lg border border-onyx-500/60 bg-onyx-800/70 p-5">
            <h3
              className={`mb-3 text-xs font-semibold uppercase tracking-[0.15em] ${
                invalid ? "text-mist" : "text-gold"
              }`}
            >
              {invalid ? "Hold on" : "The other side"}
            </h3>

            {error ? (
              <p className="text-sm text-rose-400">{error}</p>
            ) : (
              <div className="prose-counter whitespace-pre-line text-[15px] leading-relaxed text-parchment/90">
                {counter}
                {loading && (
                  <span className="ml-0.5 inline-block h-4 w-2 animate-pulse bg-gold align-middle" />
                )}
              </div>
            )}
          </div>

          <button
            onClick={reset}
            className="mt-5 text-sm font-medium text-mist underline-offset-2 transition hover:text-gold hover:underline"
          >
            Reconsider your answer
          </button>
        </div>
      )}
    </div>
  );
}
