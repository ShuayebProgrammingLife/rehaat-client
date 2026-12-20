"use client";

import { useRef, useState } from "react";
import { CircleCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CONTACT_SUBJECTS,
  MESSAGE_MAX,
  validateContact,
  type ContactErrors,
  type ContactValues,
} from "@/lib/contact-validation";

const EMPTY: ContactValues = { name: "", email: "", subject: "", message: "" };
const fieldClass =
  "w-full rounded-lg border border-input bg-background px-3 text-sm";

export function ContactForm() {
  const [values, setValues] = useState<ContactValues>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [sent, setSent] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  function update<K extends keyof ContactValues>(
    key: K,
    value: ContactValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateContact(values);
    setErrors(found);

    const firstInvalid = (Object.keys(found) as (keyof ContactValues)[])[0];
    if (firstInvalid) {
      formRef.current
        ?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)
        ?.focus();
      return;
    }

    // UI only for now: the message is not sent anywhere yet.
    setSent(true);
    toast.success("Thanks, your message has been recorded");
  }

  if (sent) {
    return (
      <div
        role="status"
        className="flex flex-col items-center rounded-xl border bg-card px-6 py-14 text-center"
      >
        <CircleCheck className="size-12 text-success" aria-hidden="true" />
        <h2 className="mt-4 text-xl font-semibold">Message received</h2>
        <p className="mt-2 max-w-sm text-muted-foreground">
          Thank you for contacting ReHaat. We will reply to{" "}
          {values.email.trim()} as soon as we can.
        </p>
        <Button
          variant="outline"
          className="mt-6"
          onClick={() => {
            setValues(EMPTY);
            setSent(false);
          }}
        >
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      className="space-y-5 rounded-xl border bg-card p-6"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="mb-1.5 block text-sm font-medium"
          >
            Your name
          </label>
          <Input
            id="contact-name"
            name="name"
            autoComplete="name"
            value={values.name}
            onChange={(e) => update("name", e.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            className="h-11 bg-background"
          />
          {errors.name && (
            <p
              id="contact-name-error"
              role="alert"
              className="mt-1.5 text-sm text-destructive"
            >
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block text-sm font-medium"
          >
            Email address
          </label>
          <Input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(e) => update("email", e.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            className="h-11 bg-background"
          />
          {errors.email && (
            <p
              id="contact-email-error"
              role="alert"
              className="mt-1.5 text-sm text-destructive"
            >
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-subject"
          className="mb-1.5 block text-sm font-medium"
        >
          Subject
        </label>
        <select
          id="contact-subject"
          name="subject"
          value={values.subject}
          onChange={(e) => update("subject", e.target.value)}
          aria-invalid={Boolean(errors.subject)}
          aria-describedby={
            errors.subject ? "contact-subject-error" : undefined
          }
          className={`${fieldClass} h-11`}
        >
          <option value="">Choose a subject</option>
          {CONTACT_SUBJECTS.map((subject) => (
            <option key={subject} value={subject}>
              {subject}
            </option>
          ))}
        </select>
        {errors.subject && (
          <p
            id="contact-subject-error"
            role="alert"
            className="mt-1.5 text-sm text-destructive"
          >
            {errors.subject}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-sm font-medium"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          value={values.message}
          onChange={(e) => update("message", e.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={
            errors.message ? "contact-message-error" : "contact-message-count"
          }
          className={`${fieldClass} py-2.5`}
        />
        <div className="mt-1.5 flex items-start justify-between gap-3">
          {errors.message ? (
            <p
              id="contact-message-error"
              role="alert"
              className="text-sm text-destructive"
            >
              {errors.message}
            </p>
          ) : (
            <span />
          )}
          <p
            id="contact-message-count"
            className="ml-auto text-xs text-muted-foreground tabular-nums"
          >
            {values.message.trim().length}/{MESSAGE_MAX}
          </p>
        </div>
      </div>

      <Button type="submit" size="lg" className="h-11 w-full sm:w-auto">
        Send message
      </Button>
    </form>
  );
}
