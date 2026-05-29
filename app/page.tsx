import Link from "next/link";
import { getDilemmas } from "@/lib/questions";

export default function HomePage() {
  const dilemmas = getDilemmas();

  return (
    <div>
      <section className="mb-12">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-gold">
          Trials of Conscience
        </p>
        <h1 className="font-serif text-4xl font-bold leading-tight text-parchment sm:text-5xl">
          Every life weighed. Every choice contested.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-mist">
          In a world that conquered death, the scythes must decide who lives and
          who is gleaned, and they cannot agree on what is right. Step into those
          dilemmas yourself. Say whether you think each is right or wrong and
          why, and the other side will answer you, because in matters of life and
          death, no conviction goes unchallenged.
        </p>
      </section>

      <section>
        <h2 className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-mist">
          Choose a dilemma
        </h2>
        <ul className="grid gap-4">
          {dilemmas.map((d) => (
            <li key={d.id}>
              <Link
                href={`/dilemma/${d.id}`}
                className="group block rounded-xl border border-onyx-500/70 bg-onyx-700/60 p-5 transition hover:border-gold/50 hover:bg-onyx-600/60 hover:shadow-gold"
              >
                <h3 className="font-serif text-xl font-bold text-parchment transition group-hover:text-gold-light">
                  {d.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-mist">
                  {d.scenario}
                </p>
                <p className="mt-3 text-sm font-medium text-gold">
                  {d.prompt} <span aria-hidden>&rarr;</span>
                </p>
              </Link>
            </li>
          ))}
        </ul>
        {dilemmas.length === 0 && (
          <p className="rounded-lg border border-dashed border-onyx-500 p-6 text-center text-sm text-mist">
            No dilemmas yet. Run the app locally and visit{" "}
            <code className="rounded bg-onyx-600 px-1 text-parchment">
              /author
            </code>{" "}
            to add some.
          </p>
        )}
      </section>
    </div>
  );
}
