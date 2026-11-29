import { SubmitButton } from "@/components/SubmitButton";
import { requireAdmin } from "@/lib/auth";
import { byLotNumber } from "@/lib/format";
import type { Lot } from "@/lib/types";
import { addLot, deleteLot, setLotAvailable } from "./actions";

export default async function LotsPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("lots").select("*");
  if (error) throw new Error(error.message);
  const lots = ((data ?? []) as Lot[]).sort(byLotNumber);

  return (
    <>
      <h1 className="page-title">Available lots</h1>
      <p className="mt-1 max-w-2xl text-muted">
        The home page says no lots are available unless one is posted here. Post a lot
        when it opens up, and mark it filled when it&apos;s taken.
      </p>
      <form
        action={addLot}
        className="card mt-7 flex max-w-3xl flex-wrap items-end gap-3 p-5"
      >
        <label className="field-label basis-36">
          Lot number *
          <input name="lot_number" required className="field-input" />
        </label>
        <label className="field-label flex-1 basis-72">
          Details shown to the public
          <input
            name="details"
            placeholder="Size, rent, hookups…"
            className="field-input"
          />
        </label>
        <SubmitButton className="btn-primary">Post lot</SubmitButton>
      </form>
      {lots.length === 0 ? (
        <p className="mt-6 text-muted">No lots posted.</p>
      ) : (
        <ul className="card mt-6 max-w-3xl divide-y divide-line">
          {lots.map((lot) => (
            <li
              key={lot.id}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
            >
              <span>
                <strong>Lot {lot.lot_number}</strong>
                {lot.details ? ` · ${lot.details}` : ""}
                <br />
                <span
                  className={lot.is_available ? "font-semibold text-pine" : "text-muted"}
                >
                  {lot.is_available ? "Showing on the public site" : "Filled (hidden)"}
                </span>
              </span>
              <span className="flex gap-2">
                <form action={setLotAvailable}>
                  <input type="hidden" name="lot_id" value={lot.id} />
                  <input
                    type="hidden"
                    name="is_available"
                    value={lot.is_available ? "false" : "true"}
                  />
                  <SubmitButton className="btn-secondary">
                    {lot.is_available ? "Mark filled" : "Post again"}
                  </SubmitButton>
                </form>
                <form action={deleteLot}>
                  <input type="hidden" name="lot_id" value={lot.id} />
                  <SubmitButton className="btn-danger" pendingText="Deleting…">
                    Delete
                  </SubmitButton>
                </form>
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
