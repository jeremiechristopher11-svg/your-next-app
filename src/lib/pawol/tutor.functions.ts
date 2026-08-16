import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { askTutor } from "./tutor.server";
import type { Lang, Level } from "./data";

const schema = z.object({
  lang: z.enum(["en", "fr", "ht"]),
  level: z.enum(["debutan", "entèmedyè", "avanse"]),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(4000),
      }),
    )
    .max(40),
});

export const chatWithTutor = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => schema.parse(data))
  .handler(async ({ data }) =>
    askTutor(data.lang as Lang, data.level as Level, data.history),
  );
