# Database Setup Guide

## Problem
The smart transfer functionality is failing because some required database tables and columns are missing from the Supabase database.

## Solution
Run the provided SQL migration to add the missing tables and columns.

## Steps to Fix

### Option 1: Using Supabase Dashboard (Recommended)

1. Go to your Supabase project dashboard at https://app.supabase.com
2. Navigate to the "SQL Editor" section
3. Create a new query
4. Copy and paste the entire contents of `supabase/migrations/20240813_add_smart_transfer_features.sql`
5. Click "Run" to execute the migration

### Option 2: Using Supabase CLI

1. Make sure you have the Supabase CLI installed
2. Run the following command in your project directory:
   ```bash
   npx supabase db push
   ```

### Option 3: Manual Execution

If the above methods don't work, you can manually execute the SQL commands in the Supabase dashboard:

1. Open the SQL Editor in your Supabase dashboard
2. Run each section of the migration file separately:

#### Step 1: Add missing columns to transfers table
```sql
ALTER TABLE transfers 
ADD COLUMN IF NOT EXISTS auto_save_amount DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS auto_save_enabled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS original_amount DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS smart_save_type TEXT,
ADD COLUMN IF NOT EXISTS total_amount DECIMAL(10,2);
```

#### Step 2: Add missing columns to savings_goals table
```sql
ALTER TABLE savings_goals 
ADD COLUMN IF NOT EXISTS category TEXT,
ADD COLUMN IF NOT EXISTS priority INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS progress_percentage DECIMAL(5,2) DEFAULT 0;
```

#### Step 3: Create smart_transfer_settings table
```sql
CREATE TABLE IF NOT EXISTS smart_transfer_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  auto_save_enabled BOOLEAN DEFAULT true,
  round_up_enabled BOOLEAN DEFAULT true,
  percentage_save_enabled BOOLEAN DEFAULT false,
  percentage_save_rate DECIMAL(5,2) DEFAULT 5.00,
  daily_save_limit DECIMAL(10,2) DEFAULT 100.00,
  monthly_save_limit DECIMAL(10,2) DEFAULT 3000.00,
  preferred_savings_goal_id UUID REFERENCES savings_goals(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);
```

#### Step 4: Create transfer_analytics table
```sql
CREATE TABLE IF NOT EXISTS transfer_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  total_transfers INTEGER DEFAULT 0,
  total_amount DECIMAL(10,2) DEFAULT 0,
  auto_save_amount DECIMAL(10,2) DEFAULT 0,
  points_earned INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, date)
);
```

#### Step 5: Enable Row Level Security
```sql
ALTER TABLE smart_transfer_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE transfer_analytics ENABLE ROW LEVEL SECURITY;
```

#### Step 6: Create RLS policies
```sql
-- smart_transfer_settings policies
CREATE POLICY "Users can view their own smart transfer settings" 
ON smart_transfer_settings FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own smart transfer settings" 
ON smart_transfer_settings FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own smart transfer settings" 
ON smart_transfer_settings FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own smart transfer settings" 
ON smart_transfer_settings FOR DELETE 
USING (auth.uid() = user_id);

-- transfer_analytics policies
CREATE POLICY "Users can view their own transfer analytics" 
ON transfer_analytics FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own transfer analytics" 
ON transfer_analytics FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own transfer analytics" 
ON transfer_analytics FOR UPDATE 
USING (auth.uid() = user_id);
```

## Testing the Fix

After running the migration:

1. **Test Basic Transfer**: Try entering an amount (like 10.50) and selecting a goal, then click transfer
2. **Test Smart Saving**: 
   - Enable the "Smart Saving" toggle in the transfer card
   - Enter an amount with decimals (like 15.75)
   - You should see it rounds up to 16.00 with $0.25 smart saved
3. **Check Analytics**: Look at the "Today" tab to see transfer statistics

## What This Migration Does

- **Adds missing columns** to existing tables to support smart transfer features
- **Creates new tables** for storing user preferences and analytics
- **Sets up proper security** with Row Level Security policies
- **Adds automatic triggers** to calculate progress percentages and timestamps
- **Creates indexes** for better performance

## Files Modified

- `src/integrations/supabase/types.ts` - Updated with new table definitions
- `supabase/functions/process-transfer/index.ts` - Enhanced with analytics tracking
- `src/components/SmartTransferCard.tsx` - Improved error handling
- `supabase/migrations/20240813_add_smart_transfer_features.sql` - Migration script

## Verification

To verify the migration worked:

1. Check that the transfer functionality works without showing "Transfer Failed"
2. Verify smart saving calculations display correctly
3. Confirm that transfers update the savings goal amounts
4. Check that points are awarded properly

If you encounter any issues, check the browser console and Supabase function logs for detailed error messages.
