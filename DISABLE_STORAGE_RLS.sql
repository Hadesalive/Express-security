-- Quick SQL to disable RLS on storage buckets
-- Run this in Supabase SQL Editor

-- For Images bucket - Allow all authenticated users
CREATE POLICY "Allow all authenticated users - Images"
ON storage.objects FOR ALL
TO authenticated
USING (bucket_id = 'Images')
WITH CHECK (bucket_id = 'Images');

-- For Documents bucket
CREATE POLICY "Allow all authenticated users - Documents"
ON storage.objects FOR ALL
TO authenticated
USING (bucket_id = 'Documents')
WITH CHECK (bucket_id = 'Documents');

-- If you get "policy already exists" error, drop existing policies first:
-- DROP POLICY IF EXISTS "Allow all authenticated users - Images" ON storage.objects;
-- DROP POLICY IF EXISTS "Allow all authenticated users - Documents" ON storage.objects;
