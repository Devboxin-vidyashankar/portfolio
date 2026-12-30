import { z } from "zod";

const turn = z.discriminatedUnion("role", [
  z.object({ role: z.literal("user"), content: z.string().trim().min(1).max(1000) }),
  z.object({ role: z.literal("assistant"), content: z.string().min(1).max(6000) }),
]);

/** The browser holds the conversation. Only the recent part is accepted, which bounds the cost of one request. */
export const chatSchema = z.object({
  messages: z.array(turn).min(1).max(12)
    .refine((m) => m[0]?.role === "user" && m[m.length - 1]?.role === "user", "The conversation must start and end with the visitor."),
});
