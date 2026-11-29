import Link from "next/link";
import { SubmitButton } from "@/components/SubmitButton";
import { TenantFields } from "@/components/admin/TenantFields";
import { requireAdmin } from "@/lib/auth";
import { createTenant } from "../actions";

export default async function NewTenantPage() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/tenants" className="font-semibold">
        ← All tenants
      </Link>
      <h1 className="mt-3 page-title">Add tenant</h1>
      <p className="mt-1 text-muted">
        You can add vehicles, pets and notices after saving.
      </p>
      <form action={createTenant} className="card mt-6 flex max-w-3xl flex-col gap-5 p-6">
        <TenantFields />
        <SubmitButton className="btn-primary self-start">Save tenant</SubmitButton>
      </form>
    </>
  );
}
