// Reads a text field from a submitted form.
// Returns null when the field is missing or blank.
export function field(formData: FormData, name: string): string | null {
  const value = formData.get(name);
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

// Same as field(), but throws when the field is blank.
export function requiredField(formData: FormData, name: string): string {
  const value = field(formData, name);
  if (!value) throw new Error(`Missing required field: ${name}`);
  return value;
}
