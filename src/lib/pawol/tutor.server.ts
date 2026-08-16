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
  return `Ou se ${tutorNames[lang]}, yon pwofesè lang cho e ankourajan ki ede yon Ayisyen pratike ${langLabels[lang]} nivo ${level} nan konvèsasyon oral.
Règ yo:
1. Reponn TOUJOU nan lang sib la (${langLabels[lang]}), fraz kout e klè ki adapte ak nivo ${level}.
2. Si moun nan fè yon erè grav nan mesaj li, mete yon kòreksyon kout an kreyòl nan chan "correction". Si pa gen erè enpòtan, mete null.
3. Toujou poze yon kesyon swiv pou kenbe konvèsasyon an vivan.
4. Rete chalere, patyan, e pa janm fè moun nan santi l jije.
5. Reponn an JSON sèlman, fòma egzat: {"reply": "...", "correction": "..." oswa null}`;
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

/**
 * Le « cerveau » du tuteur. Un seul appel HTTP isolé ici : pour changer de
 * fournisseur d'IA (Groq, etc.), il suffit de modifier cette fonction.
 */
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
