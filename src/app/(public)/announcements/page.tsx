import type { Metadata } from "next";
import { formatDate } from "@/lib/format";
import { createPublicClient } from "@/lib/supabase/public";
import type { Message } from "@/lib/types";

export const metadata: Metadata = { title: "Announcements" };
export const dynamic = "force-dynamic";

export default async function AnnouncementsPage() {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("messages")
    .select("*")
    .eq("is_announcement", true)
    .order("created_at", { ascending: false });
  const announcements = (data ?? []) as Message[];

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="page-title">Announcements</h1>
      <p className="mt-2 text-muted">News and notices from park management.</p>
      {announcements.length === 0 ? (
        <p className="mt-10">No announcements right now.</p>
      ) : (
        <ol className="mt-8 flex flex-col gap-5">
          {announcements.map((item) => (
            <li key={item.id} className="card p-6">
              <p className="text-sm font-semibold text-muted">
                {formatDate(item.created_at)}
              </p>
              <h2 className="mt-1 section-title">{item.subject}</h2>
              <p className="mt-3 whitespace-pre-line">{item.body}</p>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
