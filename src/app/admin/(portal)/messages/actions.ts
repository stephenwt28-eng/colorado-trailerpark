"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { emailEveryone } from "@/lib/email";
import { field, requiredField } from "@/lib/forms";

export type SendState = { ok: boolean; message: string | null };

export async function sendMessage(
  _previous: SendState,
  formData: FormData,
): Promise<SendState> {
  const { supabase } = await requireAdmin();
  const subject = field(formData, "subject");
  const body = field(formData, "body");
  const emailTenants = formData.get("email_tenants") === "on";
  const postPublic = formData.get("post_public") === "on";

  if (!subject || !body) {
    return { ok: false, message: "Add a subject and a message." };
  }
  if (!emailTenants && !postPublic) {
    return {
      ok: false,
      message: "Choose at least one: email tenants, or post on the Announcements page.",
    };
  }

  let emailedTo: string[] = [];
  let sendError: string | null = null;

  if (emailTenants) {
    const { data: tenants, error } = await supabase
      .from("tenants")
      .select("email")
      .is("moved_out_on", null)
      .not("email", "is", null);
    if (error) return { ok: false, message: `Couldn't load tenants: ${error.message}` };
    const addresses = [...new Set((tenants ?? []).map((t) => t.email as string))];
    if (addresses.length === 0) {
      return { ok: false, message: "No current tenants have an email address on file." };
    }
    const result = await emailEveryone(addresses, subject, body);
    emailedTo = result.sentAddresses;
    sendError = result.error;
  }

  // Save a record of every message, even if some emails failed. emailed_to
  // is the actual list sent to, so a partial send can be retried later
  // against just the tenants who didn't get it.
  if (emailedTo.length > 0 || postPublic) {
    const { error } = await supabase.from("messages").insert({
      subject,
      body,
      is_announcement: postPublic,
      emailed_count: emailedTo.length,
      emailed_to: emailedTo,
    });
    if (error)
      return { ok: false, message: `Couldn't save the message: ${error.message}` };
  }

  revalidatePath("/admin/messages");

  if (sendError) {
    return {
      ok: false,
      message: `${emailedTo.length} emails sent, then sending stopped: ${sendError}. Use "Resend to the rest" below once it's fixed.`,
    };
  }

  const parts = [];
  if (emailTenants) parts.push(`emailed to ${emailedTo.length} tenants`);
  if (postPublic) parts.push("posted on the Announcements page");
  return { ok: true, message: `Message ${parts.join(" and ")}.` };
}

// Emails a message to current tenants who weren't in its emailed_to list
// yet — for picking back up after a partial send (Resend batch failure,
// hitting the daily limit, etc.) without re-emailing anyone twice.
export async function retryMessageEmail(formData: FormData) {
  const { supabase } = await requireAdmin();
  const messageId = requiredField(formData, "message_id");

  const { data: message, error: messageError } = await supabase
    .from("messages")
    .select("subject, body, emailed_to")
    .eq("id", messageId)
    .single();
  if (messageError) throw new Error(messageError.message);

  const { data: tenants, error: tenantsError } = await supabase
    .from("tenants")
    .select("email")
    .is("moved_out_on", null)
    .not("email", "is", null);
  if (tenantsError) throw new Error(tenantsError.message);

  const alreadySent = new Set(message.emailed_to);
  const remaining = [...new Set((tenants ?? []).map((t) => t.email as string))].filter(
    (email) => !alreadySent.has(email),
  );
  if (remaining.length === 0) return;

  const result = await emailEveryone(remaining, message.subject, message.body);
  const emailedTo = [...alreadySent, ...result.sentAddresses];
  const { error: updateError } = await supabase
    .from("messages")
    .update({ emailed_to: emailedTo, emailed_count: emailedTo.length })
    .eq("id", messageId);
  if (updateError) throw new Error(updateError.message);

  revalidatePath("/admin/messages");

  if (result.error) throw new Error(`Retried, but sending stopped again: ${result.error}`);
}

export async function setAnnouncement(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("messages")
    .update({ is_announcement: formData.get("is_announcement") === "true" })
    .eq("id", requiredField(formData, "message_id"));
  if (error) throw new Error(error.message);
  revalidatePath("/admin/messages");
}
