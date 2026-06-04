-- Supabase: create `transaksi` table and quick RLS policies for testing
-- Run this in Supabase SQL editor (Settings -> SQL Editor -> New query)

-- 1) Enable uuid generation function (if not present)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2) Create table
CREATE TABLE IF NOT EXISTS public.transaksi (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  no text,
  jenis text,
  tanggal timestamptz DEFAULT now(),
  kategori jsonb,
  pedagang jsonb,
  deskripsi text,
  jumlah numeric,
  metode text,
  petugas jsonb,
  status text,
  vendor text
);

-- 3) Enable Row Level Security (recommended) and create permissive policies for testing
ALTER TABLE public.transaksi ENABLE ROW LEVEL SECURITY;

-- Allow anonymous role to SELECT (read)
CREATE POLICY anon_select ON public.transaksi
  FOR SELECT
  USING (true);

-- Allow anonymous role to INSERT (for quick testing from client)
CREATE POLICY anon_insert ON public.transaksi
  FOR INSERT
  WITH CHECK (true);

-- (Optional) Allow anonymous role to UPDATE/DELETE if desired during testing
-- CREATE POLICY anon_update ON public.transaksi FOR UPDATE USING (true) WITH CHECK (true);
-- CREATE POLICY anon_delete ON public.transaksi FOR DELETE USING (true);

-- Notes:
--  - For production, tighten policies to restrict write access and require authentication.
--  - Ensure columns that receive JSON (kategori, pedagang, petugas) are provided as JSON objects from the client.
