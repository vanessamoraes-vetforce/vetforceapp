-- Create storage bucket for share images
INSERT INTO storage.buckets (id, name, public)
VALUES ('share-images', 'share-images', true)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload their own share images
CREATE POLICY "Users can upload own share images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'share-images' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow public read access to share images
CREATE POLICY "Public can view share images"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'share-images');

-- Allow users to update their own images
CREATE POLICY "Users can update own share images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'share-images' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to delete their own images
CREATE POLICY "Users can delete own share images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'share-images' AND
  auth.uid()::text = (storage.foldername(name))[1]
);