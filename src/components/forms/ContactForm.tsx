"use client";

import { useRef, useState } from "react";
import { CONTACT_TOPICS, validateContact, type ContactInput, type FieldErrors } from "@/lib/booking/validation";
import { Icon } from "@/components/ui/Icon";

export function ContactForm({ defaultTopic = "General", messagePlaceholder }: { defaultTopic?: (typeof CONTACT_TOPICS)[number]; messagePlaceholder?: string }) {
  const [form, setForm] = useState<ContactInput>({ topic: defaultTopic, name: "", mobile: "", email: "", message: "" });
  const [errors, setErrors] = useState<FieldErrors<ContactInput>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [website, setWebsite] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const set = (k: keyof ContactInput, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const ep = (k: keyof ContactInput) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `c-${k}-error` : undefined,
  });
  const Err = ({ k }: { k: keyof ContactInput }) =>
    errors[k] ? (
      <p className="field-error" id={`c-${k}-error`}>
        {errors[k]}
      </p>
    ) : null;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const check = validateContact(form);
    if (!check.ok) {
      setErrors(check.errors);
      const first = Object.keys(check.errors)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...check.data, website }),
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="contact-sent card" role="status">
        <span className="feature-icon">
          <Icon name="check" size={28} />
        </span>
        <h3>Thank you — your message has been sent.</h3>
        <p lang="hi" className="hi">धन्यवाद! आपका संदेश प्राप्त हो गया है।</p>
        <p>The Dharamshala will get back to you on the mobile number you provided.</p>
      </div>
    );
  }

  return (
    <form ref={formRef} className="contact-form card" onSubmit={onSubmit} noValidate>
      <div className="form-grid">
        <div className="field span-2">
          <label htmlFor="c-topic">
            Enquiry about <span className="label-hi" lang="hi">विषय</span>
          </label>
          <select className="input" id="c-topic" name="topic" value={form.topic} onChange={(e) => set("topic", e.target.value)}>
            {CONTACT_TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div className="field span-2">
          <label htmlFor="c-name">
            Name <span className="label-hi" lang="hi">नाम</span>
          </label>
          <input className="input" id="c-name" name="name" autoComplete="name" value={form.name} onChange={(e) => set("name", e.target.value)} {...ep("name")} />
          <Err k="name" />
        </div>
        <div className="field span-2">
          <label htmlFor="c-mobile">
            Mobile <span className="label-hi" lang="hi">मोबाइल</span>
          </label>
          <div className="input-prefix">
            <span aria-hidden="true">+91</span>
            <input className="input" id="c-mobile" name="mobile" type="tel" inputMode="tel" autoComplete="tel-national" value={form.mobile} onChange={(e) => set("mobile", e.target.value)} {...ep("mobile")} />
          </div>
          <Err k="mobile" />
        </div>
        <div className="field span-2">
          <label htmlFor="c-message">
            Message <span className="label-hi" lang="hi">संदेश</span>
          </label>
          <textarea className="input" id="c-message" name="message" rows={5} placeholder={messagePlaceholder} value={form.message} onChange={(e) => set("message", e.target.value)} {...ep("message")} />
          <Err k="message" />
        </div>
      </div>
      <div className="hp-field" aria-hidden="true">
        <label htmlFor="c-website">Website</label>
        <input id="c-website" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      {status === "error" ? (
        <p className="form-status is-error" role="alert">
          Your message could not be sent. Please try again.
        </p>
      ) : null}
      <button type="submit" className="btn btn-accent btn-lg btn-block" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
