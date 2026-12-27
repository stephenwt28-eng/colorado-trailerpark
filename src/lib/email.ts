import { Resend } from "resend";
import { site } from "@/lib/site";

// Resend's batch API accepts up to 100 emails per request.
const BATCH_SIZE = 100;

// Sends one separate email to each address, so tenants never see
// each other's email addresses.
//
// Returns the addresses actually sent to, not just a count. If a batch
// fails partway through, the caller can record sentAddresses and retry
// only the remaining addresses later, instead of re-emailing everyone.
export async function emailEveryone(addresses: string[], subject: string, body: string) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const from = process.env.EMAIL_FROM!;
  const replyTo = process.env.EMAIL_REPLY_TO || undefined;
  const text = `${body}\n\n- ${site.name} management`;

  const sentAddresses: string[] = [];
  for (let i = 0; i < addresses.length; i += BATCH_SIZE) {
    const chunk = addresses.slice(i, i + BATCH_SIZE);
    const { error } = await resend.batch.send(
      chunk.map((to) => ({ from, to: [to], replyTo, subject, text })),
    );
    if (error) return { sentAddresses, error: error.message };
    sentAddresses.push(...chunk);
  }
  return { sentAddresses, error: null };
}
