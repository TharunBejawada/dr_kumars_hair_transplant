"use client";

import { useState } from "react";
import { z } from "zod";

const contactFormSchema = z.object({
  name: z.string().trim().max(100).optional().default(""),
  email: z.string().trim().email("Please enter a valid email address").max(200),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s-]{7,15}$/, "Please enter a valid phone number"),
  city: z.string().trim().min(2, "Please enter your city").max(100),
  website: z.string().max(0).optional().default(""),
});

type Status = "idle" | "sending" | "done" | "error";

const fieldClass =
  "h-[46px] w-full rounded-[8px] border border-gray-300 bg-white px-4 text-[14px] text-gray-800 outline-none transition-shadow placeholder:text-gray-500 focus:border-brand focus:shadow-[0_0_0_3px_rgba(11,147,136,0.18)]";

export default function ContactUsForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverMsg, setServerMsg] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const raw = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const parsed = contactFormSchema.safeParse(raw);

    if (!parsed.success) {
      const map: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = String(issue.path[0]);
        map[key] ??= issue.message;
      });
      setErrors(map);
      return;
    }

    setErrors({});
    setStatus("sending");

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: parsed.data.name || "Contact Inquiry",
          email: parsed.data.email,
          phone: parsed.data.phone,
          preferredDate: "",
          message: `City: ${parsed.data.city} (via Contact Us page)`,
          source: "home",
          website: parsed.data.website,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.error ?? "Something went wrong. Please call us instead.");
      }
      setStatus("done");
      form.reset();
    } catch (err) {
      setServerMsg(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  const err = (k: string) =>
    errors[k] && (
      <span role="alert" className="mt-1 block text-[12px] text-red-600">
        {errors[k]}
      </span>
    );

  return (
    <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
      {/* Honeypot */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        className="absolute -left-[9999px] size-0 opacity-0"
      />

      <div>
        <label htmlFor="contact-name" className="sr-only">
          Name
        </label>
        <input
          id="contact-name"
          name="name"
          type="text"
          placeholder="Your Name"
          autoComplete="name"
          className={fieldClass}
          aria-invalid={!!errors.name}
        />
        {err("name")}
      </div>

      <div>
        <label htmlFor="contact-email" className="sr-only">
          Email
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          placeholder="Your Email *"
          autoComplete="email"
          required
          maxLength={320}
          className={fieldClass}
          aria-invalid={!!errors.email}
        />
        {err("email")}
      </div>

      <div>
        <label htmlFor="contact-phone" className="sr-only">
          Phone
        </label>
        <input
          id="contact-phone"
          name="phone"
          type="tel"
          placeholder="Phone *"
          autoComplete="tel"
          required
          className={fieldClass}
          aria-invalid={!!errors.phone}
        />
        {err("phone")}
      </div>

      <div>
        <label htmlFor="contact-city" className="sr-only">
          City
        </label>
        <input
          id="contact-city"
          name="city"
          type="text"
          placeholder="City *"
          required
          className={fieldClass}
          aria-invalid={!!errors.city}
        />
        {err("city")}
      </div>

      <div className="pt-1">
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex h-[46px] min-w-[150px] items-center justify-center rounded-[10px] bg-brand px-8 text-[16px] font-medium text-white transition-all duration-300 hover:bg-brand-2 hover:shadow-md disabled:opacity-70 cursor-pointer"
        >
          {status === "sending" ? "Submitting…" : "Submit"}
        </button>
      </div>

      <div aria-live="polite" className="min-h-[20px] text-[13.5px]">
        {status === "done" && (
          <p className="font-medium text-brand">
            Thank you! We have received your message and will contact you shortly.
          </p>
        )}
        {status === "error" && <p className="text-red-600">{serverMsg}</p>}
      </div>
    </form>
  );
}
