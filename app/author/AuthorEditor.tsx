"use client";

import { useState } from "react";

interface Dilemma {
  id: string;
  title: string;
  scenario: string;
  prompt: string;
  guidance?: string;
}

const EMPTY = { id: "", title: "", scenario: "", prompt: "", guidance: "" };

export default function AuthorEditor({ initial }: { initial: Dilemma[] }) {
  const [dilemmas, setDilemmas] = useState<Dilemma[]>(initial);
  const [form, setForm] = useState<Dilemma>({ ...EMPTY });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function startNew() {
    setForm({ ...EMPTY });
    setEditingId(null);
    setError(null);
    setStatus(null);
  }

  function startEdit(d: Dilemma) {
    setForm({ guidance: "", ...d });
    setEditingId(d.id);
    setError(null);
    setStatus(null);
  }

  async function refresh() {
    const res = await fetch("/api/questions");
    if (res.ok) setDilemmas(await res.json());
  }

  async function save() {
    setBusy(true);
    setError(null);
    setStatus(null);
    try {
      const method = editingId ? "PUT" : "POST";
      const res = await fetch("/api/questions", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save.");
      await refresh();
      setStatus(editingId ? "Updated and saved to file." : "Added and saved to file.");
      startNew();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this dilemma? This rewrites questions.json.")) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/questions?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete.");
      await refresh();
      setStatus("Deleted and saved to file.");
      if (editingId === id) startNew();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete.");
    } finally {
      setBusy(false);
    }
  }

  const field =
    "w-full rounded-lg border border-onyx-500 bg-onyx-800/80 p-3 text-sm text-parchment placeholder:text-mist/50 outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20";
  const label = "mb-1 block text-sm font-medium text-parchment";

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-2">
      <section className="rounded-xl border border-onyx-500/70 bg-onyx-700/60 p-6">
        <h2 className="mb-4 font-serif text-lg font-bold text-parchment">
          {editingId ? "Edit dilemma" : "New dilemma"}
        </h2>

        <div className="grid gap-4">
          <div>
            <label className={label}>Title</label>
            <input
              className={field}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="The Runaway Trolley"
            />
          </div>
          <div>
            <label className={label}>Scenario</label>
            <textarea
              className={field}
              rows={5}
              value={form.scenario}
              onChange={(e) => setForm({ ...form, scenario: e.target.value })}
              placeholder="Describe the situation the user must judge..."
            />
          </div>
          <div>
            <label className={label}>Prompt (the &quot;Is this right?&quot; question)</label>
            <input
              className={field}
              value={form.prompt}
              onChange={(e) => setForm({ ...form, prompt: e.target.value })}
              placeholder="Is it right to pull the lever?"
            />
          </div>
          <div>
            <label className={label}>
              AI guidance{" "}
              <span className="font-normal text-mist">
                (optional — ethical tensions to steer the counterargument)
              </span>
            </label>
            <textarea
              className={field}
              rows={3}
              value={form.guidance || ""}
              onChange={(e) => setForm({ ...form, guidance: e.target.value })}
              placeholder="Consequentialism vs. deontology; action vs. inaction..."
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={save}
              disabled={busy}
              className="rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-onyx-900 transition hover:bg-gold-light disabled:opacity-50"
            >
              {busy ? "Saving..." : editingId ? "Save changes" : "Add dilemma"}
            </button>
            {editingId && (
              <button
                onClick={startNew}
                disabled={busy}
                className="text-sm text-mist transition hover:text-gold"
              >
                Cancel
              </button>
            )}
          </div>

          {status && <p className="text-sm text-jewel-light">{status}</p>}
          {error && <p className="text-sm text-rose-400">{error}</p>}
        </div>
      </section>

      <section>
        <h2 className="mb-4 font-serif text-lg font-bold text-parchment">
          Existing ({dilemmas.length})
        </h2>
        <ul className="grid gap-3">
          {dilemmas.map((d) => (
            <li
              key={d.id}
              className="rounded-lg border border-onyx-500/70 bg-onyx-700/60 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-medium text-parchment">{d.title}</h3>
                  <p className="mt-1 text-xs text-mist">{d.id}</p>
                </div>
                <div className="flex shrink-0 gap-3 text-sm">
                  <button
                    onClick={() => startEdit(d)}
                    className="text-mist transition hover:text-gold"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => remove(d.id)}
                    className="text-rose-400 transition hover:text-rose-300"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </li>
          ))}
          {dilemmas.length === 0 && (
            <li className="rounded-lg border border-dashed border-onyx-500 p-6 text-center text-sm text-mist">
              No dilemmas yet. Add your first one.
            </li>
          )}
        </ul>
      </section>
    </div>
  );
}
