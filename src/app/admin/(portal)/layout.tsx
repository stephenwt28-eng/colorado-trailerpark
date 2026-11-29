import type { Metadata } from "next";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/auth";
import { signOut } from "../login/actions";

export const metadata: Metadata = {
  title: "Manager portal",
  robots: { index: false, follow: false },
};

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const { email } = await requireAdmin();

  return (
    <div className="flex min-h-screen flex-wrap text-[1.0625rem]">
      <aside className="flex w-full flex-col gap-6 bg-ink px-4 py-6 text-paper md:w-64">
        <div className="px-2">
          <p className="font-display text-2xl font-bold">211 MONROE</p>
          <p className="text-xs tracking-[0.14em] text-[#cfc5b4] uppercase">
            Manager portal
          </p>
        </div>
        <AdminNav />
        <form action={signOut} className="mt-auto flex flex-col gap-2 px-2">
          <p className="text-sm wrap-anywhere text-[#cfc5b4]">{email}</p>
          <button type="submit" className="btn-secondary">
            Sign out
          </button>
        </form>
      </aside>
      <main className="min-w-0 flex-1 basis-[560px] px-6 py-8 md:px-10">{children}</main>
    </div>
  );
}
