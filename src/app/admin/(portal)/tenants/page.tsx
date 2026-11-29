import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { byLotNumber } from "@/lib/format";
import type { Tenant } from "@/lib/types";

type TenantRow = Tenant & {
  vehicles: { plate: string | null }[];
  pets: { id: string }[];
  notices: { id: string; resolved_on: string | null }[];
};

export default async function TenantsPage({ searchParams }: PageProps<"/admin/tenants">) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().toLowerCase() : "";
  const showMovedOut = params.show === "moved-out";

  let query = supabase
    .from("tenants")
    .select("*, vehicles(plate), pets(id), notices(id, resolved_on)");
  query = showMovedOut
    ? query.not("moved_out_on", "is", null)
    : query.is("moved_out_on", null);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  const tenants = ((data ?? []) as TenantRow[])
    .filter((t) => {
      if (!q) return true;
      const plates = t.vehicles.map((v) => v.plate ?? "").join(" ");
      return `${t.full_name} ${t.lot_number} ${plates}`.toLowerCase().includes(q);
    })
    .sort(byLotNumber);

  return (
    <>
      <h1 className="page-title">Tenants</h1>
      <p className="mt-1 text-muted">
        {showMovedOut
          ? "Tenants who have moved out."
          : "Current residents of 211 Monroe."}{" "}
        Moved-out tenants stay on file.
      </p>
      <div className="mt-7 flex flex-wrap items-end gap-3">
        <form className="flex flex-1 flex-wrap items-end gap-3">
          <label className="field-label flex-1 basis-72">
            Search tenants
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Name, lot number or vehicle plate"
              className="field-input"
            />
          </label>
          <label className="field-label basis-48">
            Show
            <select
              name="show"
              defaultValue={showMovedOut ? "moved-out" : "current"}
              className="field-input"
            >
              <option value="current">Current tenants</option>
              <option value="moved-out">Moved out</option>
            </select>
          </label>
          <button type="submit" className="btn-secondary">
            Search
          </button>
        </form>
        <Link href="/admin/tenants/new" className="btn-primary">
          + Add tenant
        </Link>
      </div>
      <div className="mt-6 overflow-x-auto rounded-xl border border-line bg-card">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead className="bg-sand">
            <tr>
              <th scope="col" className="px-4 py-3">
                Lot
              </th>
              <th scope="col" className="px-4 py-3">
                Name
              </th>
              <th scope="col" className="px-4 py-3">
                Phone
              </th>
              <th scope="col" className="px-4 py-3">
                Email
              </th>
              <th scope="col" className="px-4 py-3">
                Vehicles
              </th>
              <th scope="col" className="px-4 py-3">
                Pets
              </th>
              <th scope="col" className="px-4 py-3">
                Open notices
              </th>
            </tr>
          </thead>
          <tbody>
            {tenants.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-muted">
                  No tenants found.
                </td>
              </tr>
            )}
            {tenants.map((t) => {
              const open = t.notices.filter((n) => !n.resolved_on).length;
              return (
                <tr key={t.id} className="border-t border-line">
                  <td className="px-4 py-3.5 font-bold">{t.lot_number}</td>
                  <td className="px-4 py-3.5">
                    <Link href={`/admin/tenants/${t.id}`} className="font-semibold">
                      {t.full_name}
                    </Link>
                  </td>
                  <td className="px-4 py-3.5">{t.phone ?? "—"}</td>
                  <td className="px-4 py-3.5">
                    {t.email ?? <span className="text-muted">No email on file</span>}
                  </td>
                  <td className="px-4 py-3.5">{t.vehicles.length}</td>
                  <td className="px-4 py-3.5">{t.pets.length}</td>
                  <td className="px-4 py-3.5">
                    {open > 0 ? (
                      <span className="rounded-full bg-rust-soft px-2.5 py-0.5 text-sm font-bold text-rust">
                        {open} open
                      </span>
                    ) : (
                      <span className="text-muted">None</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-muted">
        Tenants without an email address are skipped when a group email is sent.
      </p>
    </>
  );
}
