import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SubmitButton } from "@/components/SubmitButton";
import { TenantFields } from "@/components/admin/TenantFields";
import { requireAdmin } from "@/lib/auth";
import { formatDate, todayInLeadville } from "@/lib/format";
import {
  NOTICE_KINDS,
  noticeLabel,
  type Notice,
  type Pet,
  type Tenant,
  type Vehicle,
} from "@/lib/types";
import {
  addNotice,
  addPet,
  addVehicle,
  deletePet,
  deleteVehicle,
  setMovedOut,
  setNoticeResolved,
  updateTenant,
} from "../actions";

type TenantRecord = Tenant & {
  vehicles: Vehicle[];
  pets: Pet[];
  notices: Notice[];
};

export default async function TenantPage({ params }: PageProps<"/admin/tenants/[id]">) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("tenants")
    .select("*, vehicles(*), pets(*), notices(*)")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) notFound();
  const tenant = data as TenantRecord;
  const notices = [...tenant.notices].sort((a, b) =>
    (b.noted_on + b.created_at).localeCompare(a.noted_on + a.created_at),
  );

  // Pet photos are private, so we create short-lived links to show them.
  const photoPaths = tenant.pets.flatMap((p) => (p.photo_path ? [p.photo_path] : []));
  const photoUrls = new Map<string, string>();
  if (photoPaths.length > 0) {
    const { data: signed } = await supabase.storage
      .from("pet-photos")
      .createSignedUrls(photoPaths, 60 * 60);
    signed?.forEach((s) => {
      if (s.path && s.signedUrl) photoUrls.set(s.path, s.signedUrl);
    });
  }

  const today = todayInLeadville();

  return (
    <>
      <Link href="/admin/tenants" className="font-semibold">
        ← All tenants
      </Link>

      {/* Header */}
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-3.5">
        <div>
          <p className="text-sm tracking-[0.14em] text-muted uppercase">
            Lot {tenant.lot_number} ·{" "}
            {tenant.moved_out_on
              ? `Moved out ${formatDate(tenant.moved_out_on)}`
              : "Current tenant"}
          </p>
          <h1 className="mt-0.5 page-title">{tenant.full_name}</h1>
        </div>
        <form action={setMovedOut} className="flex flex-wrap items-end gap-2">
          <input type="hidden" name="tenant_id" value={tenant.id} />
          {tenant.moved_out_on ? (
            <SubmitButton className="btn-secondary">Mark as current tenant</SubmitButton>
          ) : (
            <>
              <label className="field-label text-sm">
                Move-out date
                <input
                  name="moved_out_on"
                  type="date"
                  required
                  defaultValue={today}
                  className="field-input"
                />
              </label>
              <SubmitButton className="btn-secondary">Mark moved out</SubmitButton>
            </>
          )}
        </form>
      </div>

      <div className="mt-7 flex flex-wrap items-start gap-8">
        {/* Left column */}
        <div className="flex min-w-0 flex-1 basis-[380px] flex-col gap-7">
          <section aria-labelledby="contact-heading" className="card px-6 py-5">
            <h2 id="contact-heading" className="section-title">
              Contact
            </h2>
            <dl className="mt-2.5 grid grid-cols-[120px_1fr] gap-x-3 gap-y-1.5">
              <dt className="text-muted">Address</dt>
              <dd>Lot {tenant.lot_number}, 211 Monroe Ave</dd>
              <dt className="text-muted">Phone</dt>
              <dd>{tenant.phone ?? "—"}</dd>
              <dt className="text-muted">Email</dt>
              <dd className="wrap-anywhere">
                {tenant.email
                  ? `${tenant.email} · gets group emails`
                  : "No email on file"}
              </dd>
              <dt className="text-muted">Moved in</dt>
              <dd>{formatDate(tenant.moved_in_on) || "—"}</dd>
              {tenant.notes && (
                <>
                  <dt className="text-muted">Notes</dt>
                  <dd className="whitespace-pre-line">{tenant.notes}</dd>
                </>
              )}
            </dl>
            <details className="mt-4">
              <summary className="cursor-pointer font-semibold text-timber">
                Edit details
              </summary>
              <form action={updateTenant} className="mt-4 flex flex-col gap-4">
                <input type="hidden" name="tenant_id" value={tenant.id} />
                <TenantFields tenant={tenant} />
                <SubmitButton className="btn-primary self-start">
                  Save changes
                </SubmitButton>
              </form>
            </details>
          </section>

          <section aria-labelledby="vehicles-heading">
            <h2 id="vehicles-heading" className="section-title">
              Vehicles
            </h2>
            {tenant.vehicles.length === 0 ? (
              <p className="mt-2 text-muted">No vehicles on file.</p>
            ) : (
              <ul className="card mt-2.5 divide-y divide-line">
                {tenant.vehicles.map((v) => (
                  <li key={v.id} className="flex justify-between gap-3 px-4 py-3">
                    <span>
                      <strong>
                        {[v.year, v.make, v.model].filter(Boolean).join(" ") || "Vehicle"}
                      </strong>
                      {v.color ? ` · ${v.color}` : ""}
                      <br />
                      <span className="text-muted">
                        Plate {v.plate ?? "—"}
                        {v.plate_state ? ` · ${v.plate_state}` : ""}
                      </span>
                    </span>
                    <form action={deleteVehicle} className="self-center">
                      <input type="hidden" name="tenant_id" value={tenant.id} />
                      <input type="hidden" name="vehicle_id" value={v.id} />
                      <SubmitButton className="btn-danger" pendingText="Removing…">
                        Remove
                      </SubmitButton>
                    </form>
                  </li>
                ))}
              </ul>
            )}
            <details className="mt-3">
              <summary className="cursor-pointer font-semibold text-timber">
                + Add vehicle
              </summary>
              <form
                action={addVehicle}
                className="card mt-3 grid gap-3 p-5 sm:grid-cols-3"
              >
                <input type="hidden" name="tenant_id" value={tenant.id} />
                <label className="field-label">
                  Year
                  <input name="year" className="field-input" />
                </label>
                <label className="field-label">
                  Make
                  <input name="make" className="field-input" />
                </label>
                <label className="field-label">
                  Model
                  <input name="model" className="field-input" />
                </label>
                <label className="field-label">
                  Color
                  <input name="color" className="field-input" />
                </label>
                <label className="field-label">
                  Plate
                  <input name="plate" className="field-input" />
                </label>
                <label className="field-label">
                  State
                  <input
                    name="plate_state"
                    defaultValue="CO"
                    maxLength={2}
                    className="field-input"
                  />
                </label>
                <SubmitButton className="btn-primary self-start sm:col-span-3 sm:justify-self-start">
                  Add vehicle
                </SubmitButton>
              </form>
            </details>
          </section>

          <section aria-labelledby="pets-heading">
            <h2 id="pets-heading" className="section-title">
              Pets
            </h2>
            {tenant.pets.length === 0 ? (
              <p className="mt-2 text-muted">No pets on file.</p>
            ) : (
              <div className="mt-2.5 grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-4">
                {tenant.pets.map((pet) => {
                  const url = pet.photo_path ? photoUrls.get(pet.photo_path) : undefined;
                  return (
                    <figure key={pet.id} className="card overflow-hidden">
                      <div className="relative flex h-36 items-center justify-center bg-[#cfc5b4] text-sm">
                        {url ? (
                          <Image
                            src={url}
                            alt={`Photo of ${pet.name}`}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        ) : (
                          "No photo"
                        )}
                      </div>
                      <figcaption className="px-3.5 py-2.5">
                        <strong>{pet.name}</strong>
                        <br />
                        <span className="text-muted">
                          {[pet.kind, pet.breed].filter(Boolean).join(" · ") || "—"}
                        </span>
                        <form action={deletePet}>
                          <input type="hidden" name="tenant_id" value={tenant.id} />
                          <input type="hidden" name="pet_id" value={pet.id} />
                          <SubmitButton
                            className="btn-danger -ml-3"
                            pendingText="Removing…"
                          >
                            Remove
                          </SubmitButton>
                        </form>
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
            )}
            <details className="mt-3">
              <summary className="cursor-pointer font-semibold text-timber">
                + Add pet with photo
              </summary>
              <form action={addPet} className="card mt-3 grid gap-3 p-5 sm:grid-cols-3">
                <input type="hidden" name="tenant_id" value={tenant.id} />
                <label className="field-label">
                  Name *<input name="name" required className="field-input" />
                </label>
                <label className="field-label">
                  Kind
                  <input name="kind" placeholder="Dog, cat…" className="field-input" />
                </label>
                <label className="field-label">
                  Breed
                  <input name="breed" className="field-input" />
                </label>
                <label className="field-label sm:col-span-3">
                  Photo (5 MB max)
                  <input
                    name="photo"
                    type="file"
                    accept="image/*"
                    className="field-input py-2"
                  />
                </label>
                <SubmitButton
                  className="btn-primary sm:col-span-3 sm:justify-self-start"
                  pendingText="Uploading…"
                >
                  Add pet
                </SubmitButton>
              </form>
            </details>
          </section>
        </div>

        {/* Right column: notices log */}
        <section aria-labelledby="log-heading" className="min-w-0 flex-1 basis-[420px]">
          <h2 id="log-heading" className="section-title">
            Notices &amp; conversations
          </h2>
          <p className="mt-1 mb-3.5 text-muted">
            A dated record of rule-violation conversations, warnings and notices of
            non-compliance.
          </p>
          <form action={addNotice} className="card flex flex-col gap-3 p-5">
            <input type="hidden" name="tenant_id" value={tenant.id} />
            <div className="flex flex-wrap gap-3">
              <label className="field-label flex-1 basis-48">
                Type
                <select name="kind" className="field-input">
                  {NOTICE_KINDS.map((k) => (
                    <option key={k.value} value={k.value}>
                      {k.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field-label flex-1 basis-40">
                Date
                <input
                  name="noted_on"
                  type="date"
                  required
                  defaultValue={today}
                  className="field-input"
                />
              </label>
            </div>
            <label className="field-label">
              Rule or subject *
              <input name="subject" required className="field-input" />
            </label>
            <label className="field-label">
              What happened
              <textarea name="details" rows={3} className="field-input py-2" />
            </label>
            <SubmitButton className="btn-primary self-start">Add to record</SubmitButton>
          </form>
          {notices.length === 0 ? (
            <p className="mt-5 text-muted">Nothing on record.</p>
          ) : (
            <ol className="mt-5 flex flex-col gap-3.5">
              {notices.map((n) => (
                <li key={n.id} className="card px-5 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${
                        n.kind === "conversation"
                          ? "bg-sand text-ink"
                          : "bg-rust-soft text-rust"
                      }`}
                    >
                      {noticeLabel(n.kind)}
                    </span>
                    {n.resolved_on ? (
                      <span className="rounded-full bg-pine-soft px-2.5 py-0.5 text-sm font-bold text-pine">
                        Resolved {formatDate(n.resolved_on)}
                      </span>
                    ) : (
                      <span className="rounded-full bg-ink px-2.5 py-0.5 text-sm font-bold text-paper">
                        Open
                      </span>
                    )}
                    <span className="text-sm text-muted">{formatDate(n.noted_on)}</span>
                  </div>
                  <p className="mt-2 font-bold">{n.subject}</p>
                  {n.details && <p className="mt-0.5 whitespace-pre-line">{n.details}</p>}
                  <form action={setNoticeResolved} className="mt-2">
                    <input type="hidden" name="tenant_id" value={tenant.id} />
                    <input type="hidden" name="notice_id" value={n.id} />
                    {n.resolved_on ? (
                      <SubmitButton className="btn-danger -ml-3">Reopen</SubmitButton>
                    ) : (
                      <>
                        <input type="hidden" name="resolved_on" value={today} />
                        <SubmitButton className="btn-secondary">
                          Mark resolved
                        </SubmitButton>
                      </>
                    )}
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
