import { NextRequest } from "next/server";
import OpenAI from "openai";
import { getDilemma } from "@/lib/questions";

export const runtime = "nodejs";

const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

function buildPrompt(scenario: string, prompt: string, reasoning: string) {
  return `Moral dilemma: "${scenario}"

The question posed: "${prompt}"

Here is what the user thinks, in their own words:
"${reasoning}"

First, internally identify the position the user is taking. Then write a counterargument that makes the strongest possible case for the opposing view. Engage directly and respectfully with the specific points the user raised.`;
}

const SYSTEM_PROMPT = `You are a thoughtful moral philosophy guide. The user will share their own view on a moral dilemma. Your goal is not to tell them they are wrong, but to reveal how genuinely complex the question is by presenting the strongest, most charitable version of the opposing view.

Rules:
- Infer the user's position from what they wrote, then argue the other side.
- Respect the user's position; never be condescending or preachy.
- Present the strongest opposing case, then name 2-3 ethical lenses that pull in different directions (for example consequentialism, deontology/duties, virtue ethics, care ethics, justice/fairness).
- Be concrete and specific to THIS dilemma and to what the user actually said, not generic.
- Keep it to roughly 150-220 words, in 2-3 short paragraphs.
- End with one sentence acknowledging that reasonable, good-faith people genuinely disagree here.
- Do not use headings, bullet lists, or markdown formatting. Write in plain flowing prose.`;

const CLASSIFIER_SYSTEM = `You decide whether a user's message is a sincere, on-topic attempt to express their own opinion about a specific moral dilemma.

Reply with exactly one word, either VALID or INVALID.

VALID: the message expresses some genuine stance, judgment, or reasoning about the dilemma, even if brief, informal, one-sided, or imperfectly worded (e.g. "yes it's wrong because killing is killing", "I think the new order has a point").

INVALID: the message does not engage with the dilemma at all. This includes gibberish or keyboard mashing, tests like "test" or "asdf", empty filler, jokes or trolling that state no position ("I'm a fuck bot", "lol"), questions back to you, or text about something unrelated.

When unsure, lean VALID. Output only the single word.`;

// Returns true if the user's message is a real attempt to answer the dilemma.
async function isGenuineResponse(
  openai: OpenAI,
  scenario: string,
  prompt: string,
  reasoning: string
): Promise<boolean> {
  try {
    const res = await openai.chat.completions.create({
      model: MODEL,
      temperature: 0,
      max_tokens: 1,
      messages: [
        { role: "system", content: CLASSIFIER_SYSTEM },
        {
          role: "user",
          content: `Moral dilemma: "${scenario}"\nQuestion: "${prompt}"\n\nUser's message:\n"${reasoning}"\n\nIs this a sincere, on-topic response? Answer VALID or INVALID.`,
        },
      ],
    });
    const verdict = res.choices[0]?.message?.content?.trim().toUpperCase() ?? "";
    return !verdict.startsWith("INVALID");
  } catch {
    // If the check itself fails, don't block the user.
    return true;
  }
}

export async function POST(req: NextRequest) {
  if (!process.env.OPENAI_API_KEY) {
    return new Response(
      "Missing OPENAI_API_KEY. Add it to your environment variables.",
      { status: 500 }
    );
  }

  let body: { id?: string; reasoning?: string };
  try {
    body = await req.json();
  } catch {
    return new Response("Invalid request body.", { status: 400 });
  }

  const { id, reasoning = "" } = body;

  if (!id) {
    return new Response("Missing 'id'.", { status: 400 });
  }

  if (!reasoning.trim()) {
    return new Response("Please share your thoughts first.", { status: 400 });
  }

  const dilemma = getDilemma(id);
  if (!dilemma) {
    return new Response("Dilemma not found.", { status: 404 });
  }

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const genuine = await isGenuineResponse(
    openai,
    dilemma.scenario,
    dilemma.prompt,
    reasoning.trim()
  );

  if (!genuine) {
    const message = `It doesn't look like you've shared a real opinion on this dilemma yet. To give you the other side, I need to know where you actually land: do you think this is right or wrong, and why? Share that and I'll make the strongest case against it.`;
    return new Response(message, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Counter-Status": "invalid",
      },
    });
  }

  const userPrompt =
    buildPrompt(dilemma.scenario, dilemma.prompt, reasoning.trim()) +
    (dilemma.guidance
      ? `\n\nRelevant tensions to draw on (for your reference, do not quote verbatim): ${dilemma.guidance}`
      : "");

  try {
    const completion = await openai.chat.completions.create({
      model: MODEL,
      stream: true,
      temperature: 0.8,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
    });

    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const chunk of completion) {
            const text = chunk.choices[0]?.delta?.content;
            if (text) {
              controller.enqueue(encoder.encode(text));
            }
          }
        } catch (err) {
          controller.enqueue(
            encoder.encode("\n\n[The counterargument was cut short.]")
          );
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Counter-Status": "valid",
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to reach OpenAI.";
    return new Response(message, { status: 502 });
  }
}
