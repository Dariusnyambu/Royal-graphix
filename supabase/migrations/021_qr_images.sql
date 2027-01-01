-- Public read; uploads only happen through the rate-limited edge function
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('qr-images', 'qr-images', true, 3145728, array['image/jpeg','image/png','image/webp']) on conflict do nothing;
