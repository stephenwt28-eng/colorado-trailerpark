-- Records exactly which addresses a message was emailed to, so a partial
-- send (stopped partway through by Resend) can be retried against just the
-- tenants who didn't get it yet, instead of re-emailing everyone.
alter table public.messages
  add column emailed_to text[] not null default '{}';
