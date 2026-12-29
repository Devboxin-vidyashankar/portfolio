import { z } from "zod";

/** Header fields must stay on one line. */
const line = (min: number, max: number, message: string) => z.string().trim().min(min, message).max(max, `Use ${max} characters or fewer.`).refine((s) => !/[\r\n]/.test(s), message);

export const contactSchema = z.object({
  name: line(2, 100, "Enter your name."),
  email: z.string().trim().max(200).pipe(z.email("Enter an email address like name@example.com.")),
  subject: line(3, 150, "Enter a subject."),
  message: z.string().trim().min(10, "Write at least 10 characters.").max(4000, "Use 4000 characters or fewer."),
  /** Honeypot. People never see it, bots fill it in. */
  website: z.string().max(500).optional().default(""),
  /** Milliseconds between opening the form and sending it. */
  elapsed: z.number().nonnegative().optional().default(0),
});
export type ContactMessage = z.infer<typeof contactSchema>;
