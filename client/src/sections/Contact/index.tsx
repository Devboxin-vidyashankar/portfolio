import { useEffect, useRef, useState, type FormEvent } from "react";
import { CircleAlert, CircleCheck, LoaderCircle, Mail, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/field";
import { Placeholder } from "@/components/common/Placeholder";
import { ResumeButton } from "@/components/common/ResumeButton";
import { Reveal } from "@/components/animations/Reveal";
import { SocialLinks } from "@/components/layout/Footer";
import { Stage } from "@/components/3d/Stage";
import { site } from "@/data/site";
import { apiBase, sendContact } from "@/services/api";
import { contactSchema } from "@/utils/contactSchema";

type State = { kind: "idle" | "sending" | "sent" } | { kind: "error"; message: string };

function Form() {
  const [state, setState] = useState<State>({ kind: "idle" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const form = useRef<HTMLFormElement>(null);
  const opened = useRef(Date.now());
  useEffect(() => {
    const f = (e: Event) => {
      const el = form.current?.elements.namedItem("subject") as HTMLInputElement | null;
      if (el && !el.value) el.value = (e as CustomEvent<string>).detail;
    };
    window.addEventListener("contact:subject", f);
    return () => window.removeEventListener("contact:subject", f);
  }, []);

  const showErrors = (fields: Record<string, string>) => {
    setErrors(fields);
    const first = ["name", "email", "subject", "message"].find((k) => fields[k]);
    if (first) (form.current?.elements.namedItem(first) as HTMLElement | null)?.focus();
  };

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state.kind === "sending") return;
    const raw = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const parsed = contactSchema.safeParse(raw);
    if (!parsed.success) {
      const f: Record<string, string> = {};
      for (const i of parsed.error.issues) f[String(i.path[0])] ??= i.message;
      setState({ kind: "idle" });
      return showErrors(f);
    }
    setErrors({});
    setState({ kind: "sending" });
    const r = await sendContact({ ...parsed.data, website: raw.website ?? "", elapsed: Date.now() - opened.current });
    if (r.ok) { form.current?.reset(); setState({ kind: "sent" }); }
    else { setState({ kind: "error", message: r.message }); if (r.fields) showErrors(r.fields); }
  }

  const clear = (k: string) => () => { if (errors[k]) setErrors(({ [k]: _, ...rest }) => rest); };
  return (
    <form ref={form} onSubmit={submit} noValidate className="grid gap-5" aria-label="Contact form">
      <div className="grid gap-5 sm:grid-cols-2">
        <Input id="name" name="name" label="Name" autoComplete="name" placeholder="Your full name" maxLength={100} error={errors.name} onInput={clear("name")} />
        <Input id="email" name="email" type="email" label="Email" autoComplete="email" placeholder="you@example.com" maxLength={200} error={errors.email} onInput={clear("email")} />
      </div>
      <Input id="subject" name="subject" label="Subject" placeholder="What is this about?" maxLength={150} error={errors.subject} onInput={clear("subject")} />
      <Textarea id="message" name="message" label="Message" placeholder="Tell me about your project, timeline and what you need help with." maxLength={4000} error={errors.message} onInput={clear("message")} />
      <div aria-hidden className="absolute -left-[9999px]"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <Button type="submit" disabled={state.kind === "sending"} className="w-full sm:w-auto sm:justify-self-start">
        {state.kind === "sending" ? <><LoaderCircle className="animate-spin" />Sending</> : <>Send message<Send /></>}
      </Button>
      <div role="status" aria-live="polite">
        {state.kind === "sent" && <p className="flex gap-3 text-good"><CircleCheck className="mt-0.5 size-5 shrink-0" />Message sent. I will reply to the address you gave.</p>}
        {state.kind === "error" && <p className="flex gap-3 text-bad"><CircleAlert className="mt-0.5 size-5 shrink-0" />{state.message}</p>}
      </div>
    </form>
  );
}

export const Contact = () => (
  <section id="contact" data-tint="1" aria-labelledby="con-h" className="gutter band relative overflow-clip">
    <div className="frame grid items-center gap-x-14 gap-y-8 lg:grid-cols-[1.1fr_1fr]">
      <div>
        <Reveal className="soft-pad">
          <h2 id="con-h" className="display max-w-[14ch] text-[clamp(2.6rem,5.6vw,5.4rem)]">Let's Build Something Extraordinary.</h2>
          <p className="mt-4 max-w-[50ch] text-lg text-soft">Have a product to build, a system to untangle or an AI feature that needs to be dependable? Tell me about it.</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {site.email ? <Button asChild><a href={`mailto:${site.email}`}><Mail />{site.email}</a></Button> : <Placeholder>public email address</Placeholder>}
            {site.resume.available && <ResumeButton />}
            {!site.social.linkedin && <Placeholder>LinkedIn profile</Placeholder>}
          </div>
          <div className="mt-2"><SocialLinks /></div>
        </Reveal>
        <Stage drag scene="contact" className="h-[19rem] max-lg:-mx-5 lg:h-[27rem]" />
      </div>
      {apiBase && <div className="panel relative rounded-3xl p-6 sm:p-9"><Form /></div>}
    </div>
  </section>
);
