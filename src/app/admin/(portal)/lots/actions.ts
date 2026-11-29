"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { field, requiredField } from "@/lib/forms";

export async function addLot(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("lots").insert({
    lot_number: requiredField(formData, "lot_number"),
    details: field(formData, "details"),
    is_available: true,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/lots");
}

export async function setLotAvailable(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("lots")
    .update({ is_available: formData.get("is_available") === "true" })
    .eq("id", requiredField(formData, "lot_id"));
  if (error) throw new Error(error.message);
  revalidatePath("/admin/lots");
}

export async function deleteLot(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("lots")
    .delete()
    .eq("id", requiredField(formData, "lot_id"));
  if (error) throw new Error(error.message);
  revalidatePath("/admin/lots");
}
