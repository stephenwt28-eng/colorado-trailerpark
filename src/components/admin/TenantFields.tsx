import type { Tenant } from "@/lib/types";

// The form fields shared by "Add tenant" and "Edit details".
export function TenantFields({ tenant }: { tenant?: Tenant }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="field-label">
        Lot number *
        <input
          name="lot_number"
          required
          defaultValue={tenant?.lot_number}
          className="field-input"
        />
      </label>
      <label className="field-label">
        Full name *
        <input
          name="full_name"
          required
          defaultValue={tenant?.full_name}
          className="field-input"
        />
      </label>
      <label className="field-label">
        Phone
        <input
          name="phone"
          type="tel"
          defaultValue={tenant?.phone ?? ""}
          className="field-input"
        />
      </label>
      <label className="field-label">
        Email (for group emails)
        <input
          name="email"
          type="email"
          defaultValue={tenant?.email ?? ""}
          className="field-input"
        />
      </label>
      <label className="field-label">
        Move-in date
        <input
          name="moved_in_on"
          type="date"
          defaultValue={tenant?.moved_in_on ?? ""}
          className="field-input"
        />
      </label>
      <label className="field-label sm:col-span-2">
        Notes
        <textarea
          name="notes"
          rows={3}
          defaultValue={tenant?.notes ?? ""}
          className="field-input py-2"
        />
      </label>
    </div>
  );
}
