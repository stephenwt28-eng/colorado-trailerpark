"use client";

import { useActionState, useEffect, useRef } from "react";
import { sendMessage, type SendState } from "./actions";

const initialState: SendState = { ok: false, message: null };

export function MessageForm({ emailCount }: { emailCount: number }) {
  const [state, formAction, pending] = useActionState(sendMessage, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  // Clear the form after a successful send.
  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="card flex flex-col gap-4 p-6">
      <h2 className="section-title">New message</h2>
      {state.message && (
        <p
          role="status"
          className={`rounded-md px-4 py-3 font-semibold ${
            state.ok ? "bg-pine-soft text-pine" : "bg-rust-soft text-rust"
          }`}
        >
          {state.message}
        </p>
      )}
      <label className="field-label">
        Subject
        <input name="subject" required className="field-input" />
      </label>
      <label className="field-label">
        Message
        <textarea name="body" rows={9} required className="field-input py-2" />
      </label>
      <fieldset className="flex flex-col gap-1">
        <legend className="mb-1.5 font-semibold">Send it to</legend>
        <label className="flex min-h-11 items-center gap-2.5">
          <input
            type="checkbox"
            name="email_tenants"
            defaultChecked
            className="size-5 accent-timber"
          />
          Email all current tenants ({emailCount} have an email on file)
        </label>
        <label className="flex min-h-11 items-center gap-2.5">
          <input type="checkbox" name="post_public" className="size-5 accent-timber" />
          Post on the public Announcements page
        </label>
      </fieldset>
      <p className="rounded-md bg-sand px-3.5 py-3 text-[0.9375rem]">
        Colorado requires notices that landlords must give residents to be in English and
        Spanish. Write both versions in the message when it is a required notice.
      </p>
      <button type="submit" disabled={pending} className="btn-primary self-start">
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
