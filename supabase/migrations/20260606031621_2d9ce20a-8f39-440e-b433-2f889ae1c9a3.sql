
DO $$ BEGIN
  CREATE POLICY "support attachments read" ON storage.objects FOR SELECT
    USING (bucket_id = 'originals' AND (storage.foldername(name))[1] = 'support');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "support attachments insert" ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'originals' AND (storage.foldername(name))[1] = 'support');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
