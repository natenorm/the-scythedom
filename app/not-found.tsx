import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="font-serif text-4xl font-bold text-parchment">
        Gleaned from existence
      </h1>
      <p className="mt-3 text-mist">
        That page or dilemma doesn&apos;t exist.
      </p>
      <Link
        href="/"
        className="mt-6 inline-block rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-onyx-900 transition hover:bg-gold-light"
      >
        Back to dilemmas
      </Link>
    </div>
  );
}
