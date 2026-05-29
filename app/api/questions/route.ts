import { NextRequest, NextResponse } from "next/server";
import {
  readDilemmasFromDisk,
  writeDilemmas,
  slugify,
  type Dilemma,
} from "@/lib/questions";

export const runtime = "nodejs";

const isProd = process.env.NODE_ENV === "production";

function forbidden() {
  return NextResponse.json(
    {
      error:
        "Authoring is only available in local development. Edit data/questions.json and redeploy.",
    },
    { status: 403 }
  );
}

export async function GET() {
  if (isProd) return forbidden();
  const dilemmas = await readDilemmasFromDisk();
  return NextResponse.json(dilemmas);
}

interface IncomingDilemma {
  id?: string;
  title?: string;
  scenario?: string;
  prompt?: string;
  guidance?: string;
}

function validate(d: IncomingDilemma): string | null {
  if (!d.title?.trim()) return "Title is required.";
  if (!d.scenario?.trim()) return "Scenario is required.";
  if (!d.prompt?.trim()) return "Prompt (the question) is required.";
  return null;
}

export async function POST(req: NextRequest) {
  if (isProd) return forbidden();

  const body = (await req.json().catch(() => null)) as IncomingDilemma | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid body." }, { status: 400 });
  }

  const validationError = validate(body);
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  const dilemmas = await readDilemmasFromDisk();
  let id = (body.id?.trim() || slugify(body.title!)) as string;

  if (!id) id = `dilemma-${Date.now()}`;
  let unique = id;
  let n = 2;
  while (dilemmas.some((d) => d.id === unique)) {
    unique = `${id}-${n++}`;
  }

  const newDilemma: Dilemma = {
    id: unique,
    title: body.title!.trim(),
    scenario: body.scenario!.trim(),
    prompt: body.prompt!.trim(),
    ...(body.guidance?.trim() ? { guidance: body.guidance.trim() } : {}),
  };

  dilemmas.push(newDilemma);
  await writeDilemmas(dilemmas);
  return NextResponse.json(newDilemma, { status: 201 });
}

export async function PUT(req: NextRequest) {
  if (isProd) return forbidden();

  const body = (await req.json().catch(() => null)) as IncomingDilemma | null;
  if (!body?.id) {
    return NextResponse.json(
      { error: "An 'id' is required to update." },
      { status: 400 }
    );
  }

  const validationError = validate(body);
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  const dilemmas = await readDilemmasFromDisk();
  const idx = dilemmas.findIndex((d) => d.id === body.id);
  if (idx === -1) {
    return NextResponse.json({ error: "Dilemma not found." }, { status: 404 });
  }

  dilemmas[idx] = {
    id: body.id,
    title: body.title!.trim(),
    scenario: body.scenario!.trim(),
    prompt: body.prompt!.trim(),
    ...(body.guidance?.trim() ? { guidance: body.guidance.trim() } : {}),
  };

  await writeDilemmas(dilemmas);
  return NextResponse.json(dilemmas[idx]);
}

export async function DELETE(req: NextRequest) {
  if (isProd) return forbidden();

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "An 'id' is required." }, { status: 400 });
  }

  const dilemmas = await readDilemmasFromDisk();
  const next = dilemmas.filter((d) => d.id !== id);
  if (next.length === dilemmas.length) {
    return NextResponse.json({ error: "Dilemma not found." }, { status: 404 });
  }

  await writeDilemmas(next);
  return NextResponse.json({ ok: true });
}
