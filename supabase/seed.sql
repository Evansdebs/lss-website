-- Seed required system roles and singleton website settings only.
-- All content (news, categories, announcements, events, gallery, staff,
-- programmes, downloads, school info) is managed live via the Admin Portal.

insert into public.roles (name, description) values
  ('super_admin', 'Full system access including user management and website settings'),
  ('admin', 'Manage admissions, staff, programmes, enquiries, and all content'),
  ('editor', 'Create and publish news, announcements, events, and gallery items')
on conflict (name) do nothing;

insert into public.website_settings (id, school_name, tagline, address, phone, email, whatsapp, office_hours)
values (
  1,
  'The Living Spring School',
  'Inspiring minds, shaping futures',
  'Tabora, Accra, Ghana',
  '+233 24 568 8984',
  'thelivingspringschool2@gmail.com',
  '+233245688984',
  'Mon–Fri, 7:30am – 4:00pm'
)
on conflict (id) do nothing;
