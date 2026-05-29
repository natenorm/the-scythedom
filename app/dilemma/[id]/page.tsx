import Link from "next/link";
import { notFound } from "next/navigation";
import { getDilemma, getDilemmas } from "@/lib/questions";
import DilemmaInteraction from "./DilemmaInteraction";

export function generateStaticParams() {
  return getDilemmas().map((d) => ({ id: d.id }));
}

export default async function DilemmaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const dilemma = getDilemma(id);

  if (!dilemma) {
    notFound();
  }

  return (
    <article>
      <Link
        href="/"
        className="mb-6 inline-block text-sm text-mist transition hover:text-gold"
      >
        &larr; All dilemmas
      </Link>

      <h1 className="font-serif text-4xl font-bold leading-tight text-parchment">
        {dilemma.title}
      </h1>

      <p className="mt-5 whitespace-pre-line text-lg leading-relaxed text-mist">
        {dilemma.scenario}
      </p>

      <div className="mt-8 rounded-xl border border-gold/25 bg-onyx-700/60 p-6 shadow-gold">
        <p className="font-serif text-2xl font-bold text-gold-light">
          {dilemma.prompt}
        </p>
        <DilemmaInteraction id={dilemma.id} />
      </div>
    </article>
  );
}
