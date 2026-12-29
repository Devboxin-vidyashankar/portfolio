import type { Request, Response } from "express";
import type { Mailer } from "../services/mail.js";
import { contactSchema } from "../validators/contact.js";

const MIN_FILL_MS = 2500;

export const contactController = (mailer: Mailer | null) => async (req: Request, res: Response) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0] ?? "form")] ??= i.message;
    res.status(422).json({ error: { message: "Some fields need another look.", fields } });
    return;
  }
  const m = parsed.data;
  // Answer bots with success, so they learn nothing.
  if (m.website || m.elapsed < MIN_FILL_MS) {
    req.log?.info("contact: dropped as spam");
    res.status(202).json({ ok: true });
    return;
  }
  if (!mailer) {
    res.status(503).json({ error: { message: "The contact form is not connected to email yet, so your message was not sent. Please use one of the profile links instead." } });
    return;
  }
  try {
    await mailer.send(m);
    res.status(202).json({ ok: true });
  } catch (err) {
    req.log?.error({ code: (err as { code?: string }).code }, "contact: delivery failed");
    res.status(502).json({ error: { message: "Your message could not be delivered. Please try again in a few minutes." } });
  }
};
