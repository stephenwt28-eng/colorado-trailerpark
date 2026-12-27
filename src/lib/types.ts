export type Tenant = {
  id: string;
  lot_number: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  moved_in_on: string | null;
  moved_out_on: string | null;
  notes: string | null;
  created_at: string;
};

export type Vehicle = {
  id: string;
  tenant_id: string;
  year: string | null;
  make: string | null;
  model: string | null;
  color: string | null;
  plate: string | null;
  plate_state: string | null;
};

export type Pet = {
  id: string;
  tenant_id: string;
  name: string;
  kind: string | null;
  breed: string | null;
  photo_path: string | null;
};

export type NoticeKind = "conversation" | "written_warning" | "non_compliance" | "other";

export type Notice = {
  id: string;
  tenant_id: string;
  kind: NoticeKind;
  noted_on: string;
  subject: string;
  details: string | null;
  resolved_on: string | null;
  created_at: string;
};

export type Message = {
  id: string;
  subject: string;
  body: string;
  is_announcement: boolean;
  emailed_count: number;
  emailed_to: string[];
  created_at: string;
};

export type Lot = {
  id: string;
  lot_number: string;
  details: string | null;
  is_available: boolean;
  created_at: string;
};

export const NOTICE_KINDS: { value: NoticeKind; label: string }[] = [
  { value: "conversation", label: "Conversation" },
  { value: "written_warning", label: "Written warning" },
  { value: "non_compliance", label: "Notice of non-compliance" },
  { value: "other", label: "Other" },
];

export function noticeLabel(kind: NoticeKind) {
  return NOTICE_KINDS.find((k) => k.value === kind)?.label ?? kind;
}
