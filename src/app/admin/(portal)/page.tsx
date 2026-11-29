import Link from "next/link";
import { requireAdmin } from "@/lib/auth";

export default async function DashboardPage() {
  const { supabase } = await requireAdmin();
  const [tenants, openNotices, announcements, lots] = await Promise.all([
    supabase
      .from("tenants")
      .select("id", { count: "exact", head: true })
      .is("moved_out_on", null),
    supabase
      .from("notices")
      .select("id", { count: "exact", head: true })
      .is("resolved_on", null),
    supabase
      .from("messages")
      .select("id", { count: "exact", head: true })
      .eq("is_announcement", true),
    supabase
      .from("lots")
      .select("id", { count: "exact", head: true })
      .eq("is_available", true),
  ]);

  const stats = [
    { label: "Current tenants", value: tenants.count ?? 0, href: "/admin/tenants" },
    { label: "Open notices", value: openNotices.count ?? 0, href: "/admin/tenants" },
    {
      label: "Public announcements",
      value: announcements.count ?? 0,
      href: "/admin/messages",
    },
    { label: "Lots posted as available", value: lots.count ?? 0, href: "/admin/lots" },
  ];

  return (
    <>
      <h1 className="page-title">Dashboard</h1>
      <p className="mt-1 text-muted">A quick look at 211 Monroe.</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="card flex flex-col gap-1 p-6 text-ink no-underline hover:border-timber hover:text-ink"
          >
            <span className="font-display text-5xl font-bold">{stat.value}</span>
            <span className="font-semibold">{stat.label}</span>
          </Link>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/admin/tenants/new" className="btn-primary">
          + Add tenant
        </Link>
        <Link href="/admin/messages" className="btn-secondary">
          Send a message
        </Link>
      </div>
    </>
  );
}
