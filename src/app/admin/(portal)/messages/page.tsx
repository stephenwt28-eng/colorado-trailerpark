import { SubmitButton } from "@/components/SubmitButton";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import type { Message } from "@/lib/types";
import { setAnnouncement } from "./actions";
import { MessageForm } from "./MessageForm";

export default async function MessagesPage() {
  const { supabase } = await requireAdmin();
  const [{ count }, { data }] = await Promise.all([
    supabase
      .from("tenants")
      .select("id", { count: "exact", head: true })
      .is("moved_out_on", null)
      .not("email", "is", null),
    supabase.from("messages").select("*").order("created_at", { ascending: false }),
  ]);
  const messages = (data ?? []) as Message[];

  return (
    <>
      <h1 className="page-title">Messages</h1>
      <p className="mt-1 text-muted">
        Email every current tenant at once, post on the public Announcements page, or
        both.
      </p>
      <div className="mt-7 flex flex-wrap items-start gap-8">
        <div className="min-w-0 flex-[3_1_460px]">
          <MessageForm emailCount={count ?? 0} />
        </div>
        <section aria-labelledby="sent-heading" className="min-w-0 flex-[2_1_320px]">
          <h2 id="sent-heading" className="section-title">
            Sent &amp; posted
          </h2>
          {messages.length === 0 ? (
            <p className="mt-3 text-muted">No messages yet.</p>
          ) : (
            <ol className="card mt-3 divide-y divide-line">
              {messages.map((m) => (
                <li key={m.id} className="px-4.5 py-4">
                  <p className="font-bold">{m.subject}</p>
                  <p className="mt-0.5 text-[0.9375rem] text-muted">
                    {formatDate(m.created_at)}
                    {m.emailed_count > 0 && ` · Emailed to ${m.emailed_count} tenants`}
                    {m.is_announcement && " · Posted publicly"}
                  </p>
                  <form action={setAnnouncement}>
                    <input type="hidden" name="message_id" value={m.id} />
                    <input
                      type="hidden"
                      name="is_announcement"
                      value={m.is_announcement ? "false" : "true"}
                    />
                    <SubmitButton className="btn-danger -ml-3">
                      {m.is_announcement
                        ? "Remove from public page"
                        : "Post on public page"}
                    </SubmitButton>
                  </form>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </>
  );
}
