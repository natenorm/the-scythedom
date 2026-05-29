import { notFound } from "next/navigation";
import { readDilemmasFromDisk } from "@/lib/questions";
import AuthorEditor from "./AuthorEditor";

export const dynamic = "force-dynamic";

export default async function AuthorPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  const dilemmas = await readDilemmasFromDisk();

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold text-parchment">
        Author dilemmas
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-mist">
        Changes are saved to{" "}
        <code className="rounded bg-onyx-600 px-1 text-parchment">
          data/questions.json
        </code>
        . This page only works in local development. When you&apos;re happy,
        commit the file and push to deploy:{" "}
        <code className="rounded bg-onyx-600 px-1 text-parchment">
          git commit -am &quot;update dilemmas&quot; &amp;&amp; git push
        </code>
        .
      </p>

      <AuthorEditor initial={dilemmas} />
    </div>
  );
}
