import * as z from "zod/mini";

const text = (min: number, tooShort: string, max: number) =>
  z.string().check(z.trim(), z.minLength(min, tooShort), z.maxLength(max, `Use ${max.toLocaleString("en-IN")} characters or fewer.`));

/** The server repeats these rules. This copy only gives faster feedback. */
export const contactSchema = z.object({
  name: text(2, "Enter your name.", 100),
  email: z.string().check(z.trim(), z.maxLength(200, "Use 200 characters or fewer."), z.email("Enter an email address like name@example.com.")),
  subject: text(3, "Enter a subject.", 150),
  message: text(10, "Write at least 10 characters.", 4000),
});
