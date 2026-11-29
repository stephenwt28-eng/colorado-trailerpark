"use client";

import { useActionState } from "react";
import { signIn, type LoginState } from "./actions";

const initialState: LoginState = { error: null };

export function LoginForm({ notice }: { notice: string | null }) {
  const [state, formAction, pending] = useActionState(signIn, initialState);
  const error = state.error ?? notice;

  return (
    <form action={formAction} className="mt-6 flex flex-col gap-4">
      {error && (
        <p
          role="alert"
          className="rounded-md bg-rust-soft px-4 py-3 font-semibold text-rust"
        >
          {error}
        </p>
      )}
      <label className="field-label">
        Email
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          className="field-input"
        />
      </label>
      <label className="field-label">
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="field-input"
        />
      </label>
      <button type="submit" disabled={pending} className="btn-primary mt-2">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
