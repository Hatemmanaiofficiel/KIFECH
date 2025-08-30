-- Manual SQL Test for Transfer Issues
-- Run these queries in Supabase SQL editor to diagnose issues

-- 1. Check if transfers table exists and has correct structure
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'transfers' 
ORDER BY ordinal_position;

-- 2. Check RLS policies on transfers table
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE tablename = 'transfers';

-- 3. Check if achievements table exists and has correct structure
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'achievements' 
ORDER BY ordinal_position;

-- 4. Check RLS policies on achievements table
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE tablename = 'achievements';

-- 5. Test basic insert into transfers (replace USER_ID with actual user ID)
-- INSERT INTO transfers (user_id, amount, transfer_type) 
-- VALUES ('YOUR_USER_ID_HERE', 10.50, 'manual');

-- 6. Test basic select from transfers
-- SELECT * FROM transfers WHERE user_id = 'YOUR_USER_ID_HERE' LIMIT 5;

-- 7. Test achievements select
-- SELECT * FROM achievements WHERE user_id = 'YOUR_USER_ID_HERE';

-- 8. Check savings goals table
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'savings_goals' 
ORDER BY ordinal_position;

-- 9. Test savings goals select
-- SELECT * FROM savings_goals WHERE user_id = 'YOUR_USER_ID_HERE' AND is_active = true;
