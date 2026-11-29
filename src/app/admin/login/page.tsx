import type { Metadata } from "next";
import Link from "next/link";
import { BurroMark } from "@/components/BurroMark";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Manager login",
  robots: { index: false, follow: false },
};

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  const { error } = await searchParams;
  const notice =
    error === "not-admin"
      ? "This account doesn't have manager access. Ask Stephen to add it."
      : null;

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="card w-full max-w-md p-8">
        <BurroMark className="h-12 w-16 text-timber" />
        <h1 className="mt-3 page-title">Manager login</h1>
        <p className="mt-1 text-muted">For 211 Monroe park management only.</p>
        <LoginForm notice={notice} />
        <p className="mt-6 text-center">
          <Link href="/">← Back to the public site</Link>
        </p>
      </div>
    </main>
  );
}
