"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { field, requiredField } from "@/lib/forms";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB

function tenantPage(tenantId: string) {
  return `/admin/tenants/${tenantId}`;
}

// ---------- Tenants ----------
export async function createTenant(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("tenants")
    .insert({
      lot_number: requiredField(formData, "lot_number"),
      full_name: requiredField(formData, "full_name"),
      phone: field(formData, "phone"),
      email: field(formData, "email"),
      moved_in_on: field(formData, "moved_in_on"),
      notes: field(formData, "notes"),
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  revalidatePath("/admin/tenants");
  redirect(tenantPage(data.id));
}

export async function updateTenant(formData: FormData) {
  const { supabase } = await requireAdmin();
  const tenantId = requiredField(formData, "tenant_id");
  const { error } = await supabase
    .from("tenants")
    .update({
      lot_number: requiredField(formData, "lot_number"),
      full_name: requiredField(formData, "full_name"),
      phone: field(formData, "phone"),
      email: field(formData, "email"),
      moved_in_on: field(formData, "moved_in_on"),
      notes: field(formData, "notes"),
    })
    .eq("id", tenantId);
  if (error) throw new Error(error.message);
  revalidatePath(tenantPage(tenantId));
}

// A blank date marks the tenant as current again.
export async function setMovedOut(formData: FormData) {
  const { supabase } = await requireAdmin();
  const tenantId = requiredField(formData, "tenant_id");
  const { error } = await supabase
    .from("tenants")
    .update({ moved_out_on: field(formData, "moved_out_on") })
    .eq("id", tenantId);
  if (error) throw new Error(error.message);
  revalidatePath(tenantPage(tenantId));
}

// ---------- Vehicles ----------
export async function addVehicle(formData: FormData) {
  const { supabase } = await requireAdmin();
  const tenantId = requiredField(formData, "tenant_id");
  const { error } = await supabase.from("vehicles").insert({
    tenant_id: tenantId,
    year: field(formData, "year"),
    make: field(formData, "make"),
    model: field(formData, "model"),
    color: field(formData, "color"),
    plate: field(formData, "plate")?.toUpperCase() ?? null,
    plate_state: field(formData, "plate_state")?.toUpperCase() ?? null,
  });
  if (error) throw new Error(error.message);
  revalidatePath(tenantPage(tenantId));
}

export async function deleteVehicle(formData: FormData) {
  const { supabase } = await requireAdmin();
  const tenantId = requiredField(formData, "tenant_id");
  const { error } = await supabase
    .from("vehicles")
    .delete()
    .eq("id", requiredField(formData, "vehicle_id"));
  if (error) throw new Error(error.message);
  revalidatePath(tenantPage(tenantId));
}

// ---------- Pets ----------
export async function addPet(formData: FormData) {
  const { supabase } = await requireAdmin();
  const tenantId = requiredField(formData, "tenant_id");
  let photoPath: string | null = null;
  const photo = formData.get("photo");
  if (photo instanceof File && photo.size > 0) {
    if (!photo.type.startsWith("image/")) {
      throw new Error("The pet photo must be an image file.");
    }
    if (photo.size > MAX_PHOTO_BYTES) {
      throw new Error("The pet photo must be 5 MB or smaller.");
    }
    const extension = photo.name.split(".").pop()?.toLowerCase() || "jpg";
    photoPath = `${tenantId}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from("pet-photos")
      .upload(photoPath, photo, { contentType: photo.type });
    if (uploadError) throw new Error(uploadError.message);
  }
  const { error } = await supabase.from("pets").insert({
    tenant_id: tenantId,
    name: requiredField(formData, "name"),
    kind: field(formData, "kind"),
    breed: field(formData, "breed"),
    photo_path: photoPath,
  });
  if (error) throw new Error(error.message);
  revalidatePath(tenantPage(tenantId));
}

export async function deletePet(formData: FormData) {
  const { supabase } = await requireAdmin();
  const tenantId = requiredField(formData, "tenant_id");
  const petId = requiredField(formData, "pet_id");
  const { data: pet, error } = await supabase
    .from("pets")
    .delete()
    .eq("id", petId)
    .select("photo_path")
    .single();
  if (error) throw new Error(error.message);
  if (pet.photo_path) {
    const { error: removeError } = await supabase.storage
      .from("pet-photos")
      .remove([pet.photo_path]);
    // The pet row is already gone at this point, so don't fail the request
    // over a leftover file — just leave a trail so it can be cleaned up.
    if (removeError) {
      console.error(`Failed to remove pet photo ${pet.photo_path}:`, removeError.message);
    }
  }
  revalidatePath(tenantPage(tenantId));
}

// ---------- Notices & conversations ----------
export async function addNotice(formData: FormData) {
  const { supabase } = await requireAdmin();
  const tenantId = requiredField(formData, "tenant_id");
  const { error } = await supabase.from("notices").insert({
    tenant_id: tenantId,
    kind: requiredField(formData, "kind"),
    noted_on: requiredField(formData, "noted_on"),
    subject: requiredField(formData, "subject"),
    details: field(formData, "details"),
  });
  if (error) throw new Error(error.message);
  revalidatePath(tenantPage(tenantId));
}

// A blank date reopens the notice.
export async function setNoticeResolved(formData: FormData) {
  const { supabase } = await requireAdmin();
  const tenantId = requiredField(formData, "tenant_id");
  const { error } = await supabase
    .from("notices")
    .update({ resolved_on: field(formData, "resolved_on") })
    .eq("id", requiredField(formData, "notice_id"));
  if (error) throw new Error(error.message);
  revalidatePath(tenantPage(tenantId));
}
