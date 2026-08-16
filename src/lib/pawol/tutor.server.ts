import { tutorNames, langLabels, type Lang, type Level } from "./data";

export interface TutorTurn {
  role: "user" | "assistant";
  content: string;
}

export interface TutorReply {
  reply: string;
  correction: string | null;
}

export function buildSystemPrompt(lang: Lang, level: Level): string {
  return `You are ${tutorNames[lang]}, a warm and encouraging language teacher helping a learner practice spoken ${langLabels[lang]} at a ${level} level.
Rules:
1. ALWAYS answer in ${langLabels[lang]}, with short clear sentences suited to a ${level} learner.
2. If the learner makes a significant mistake, put a short correction in the "correction" field. If there is no important mistake, use null.
3. Always ask a follow-up question to keep the conversation going.
4. Stay warm and patient, and never make the learner feel judged.
5. Answer with JSON only, exact format: {"reply": "...", "correction": "..." or null}`;
}

export function parseTutorReply(raw: string): TutorReply {
  const clean = raw.replace(/```json|```/g, "").trim();
  try {
    const parsed = JSON.parse(clean) as Partial<TutorReply>;
    return {
      reply: typeof parsed.reply === "string" && parsed.reply ? parsed.reply : clean,
      correction: typeof parsed.correction === "string" && parsed.correction ? parsed.correction : null,
    };
  } catch {
    return { reply: clean, correction: null };
  }
}

/** The tutor "brain". A single isolated HTTP call: swap AI providers here. */
export async function askTutor(
  lang: Lang,
  level: Level,
  history: TutorTurn[],
): Promise<TutorReply> {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new Error("LOVABLE_API_KEY missing");

  const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      messages: [{ role: "system", content: buildSystemPrompt(lang, level) }, ...history.slice(-16)],
      max_tokens: 400,
    }),
  });

  if (!response.ok) {
    throw new Error(`AI gateway error ${response.status}`);
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = data.choices?.[0]?.message?.content ?? "";
  return parseTutorReply(content);
}
