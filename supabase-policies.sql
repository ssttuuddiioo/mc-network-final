-- Add policies to allow public access to the companies table
-- Run this in your Supabase SQL Editor

-- Drop existing policies if any (ignore errors if they don't exist)
DROP POLICY IF EXISTS "Enable read access for all users" ON companies;
DROP POLICY IF EXISTS "Enable all access for authenticated users" ON companies;
DROP POLICY IF EXISTS "Enable insert for all users" ON companies;
DROP POLICY IF EXISTS "Enable update for all users" ON companies;
DROP POLICY IF EXISTS "Enable delete for all users" ON companies;

-- Create new policies that allow public access
CREATE POLICY "Enable read access for all users" ON companies
  FOR SELECT USING (true);

CREATE POLICY "Enable insert for all users" ON companies
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable update for all users" ON companies
  FOR UPDATE USING (true);

CREATE POLICY "Enable delete for all users" ON companies
  FOR DELETE USING (true);
