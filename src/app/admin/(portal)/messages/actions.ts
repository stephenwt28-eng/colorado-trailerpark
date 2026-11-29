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

  let emailedCount = 0;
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
    emailedCount = result.sent;
    sendError = result.error;
  }

  // Save a record of every message, even if some emails failed.
  if (emailedCount > 0 || postPublic) {
    const { error } = await supabase.from("messages").insert({
      subject,
      body,
      is_announcement: postPublic,
      emailed_count: emailedCount,
    });
    if (error)
      return { ok: false, message: `Couldn't save the message: ${error.message}` };
  }

  revalidatePath("/admin/messages");

  if (sendError) {
    return {
      ok: false,
      message: `${emailedCount} emails sent, then sending stopped: ${sendError}`,
    };
  }

  const parts = [];
  if (emailTenants) parts.push(`emailed to ${emailedCount} tenants`);
  if (postPublic) parts.push("posted on the Announcements page");
  return { ok: true, message: `Message ${parts.join(" and ")}.` };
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
