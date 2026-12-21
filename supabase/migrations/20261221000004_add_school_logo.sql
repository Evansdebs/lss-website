-- Add school logo URL to website_settings
alter table public.website_settings
  add column if not exists logo_url text;
