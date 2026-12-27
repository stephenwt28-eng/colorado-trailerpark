import { SubmitButton } from "@/components/SubmitButton";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import type { Message } from "@/lib/types";
import { retryMessageEmail, setAnnouncement } from "./actions";
import { MessageForm } from "./MessageForm";

export default async function MessagesPage() {
  const { supabase } = await requireAdmin();
  const [{ data: tenants }, { data }] = await Promise.all([
    supabase
      .from("tenants")
      .select("email")
      .is("moved_out_on", null)
      .not("email", "is", null),
    supabase.from("messages").select("*").order("created_at", { ascending: false }),
  ]);
  const eligibleEmails = [...new Set((tenants ?? []).map((t) => t.email as string))];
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
          <MessageForm emailCount={eligibleEmails.length} />
        </div>
        <section aria-labelledby="sent-heading" className="min-w-0 flex-[2_1_320px]">
          <h2 id="sent-heading" className="section-title">
            Sent &amp; posted
          </h2>
          {messages.length === 0 ? (
            <p className="mt-3 text-muted">No messages yet.</p>
          ) : (
            <ol className="card mt-3 divide-y divide-line">
              {messages.map((m) => {
                const remaining = eligibleEmails.filter(
                  (email) => !m.emailed_to.includes(email),
                );
                const incomplete = m.emailed_to.length > 0 && remaining.length > 0;
                return (
                  <li key={m.id} className="px-4.5 py-4">
                    <p className="font-bold">{m.subject}</p>
                    <p className="mt-0.5 text-[0.9375rem] text-muted">
                      {formatDate(m.created_at)}
                      {m.emailed_count > 0 && ` · Emailed to ${m.emailed_count} tenants`}
                      {m.is_announcement && " · Posted publicly"}
                    </p>
                    {incomplete && (
                      <p className="mt-0.5 text-[0.9375rem] font-semibold text-rust">
                        {remaining.length} current tenant
                        {remaining.length === 1 ? "" : "s"} didn&apos;t get this one.
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap gap-2">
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
                      {incomplete && (
                        <form action={retryMessageEmail}>
                          <input type="hidden" name="message_id" value={m.id} />
                          <SubmitButton className="btn-secondary" pendingText="Resending…">
                            Resend to the rest
                          </SubmitButton>
                        </form>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>
    </>
  );
}
