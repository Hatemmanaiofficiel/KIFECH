-- Comprehensive Database Fix Script
-- Run this in Supabase Dashboard > SQL Editor to fix all database issues

-- 1. Ensure transfers table has all required columns
ALTER TABLE public.transfers 
ADD COLUMN IF NOT EXISTS auto_save_amount DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS auto_save_enabled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS smart_save_type TEXT DEFAULT 'none',
ADD COLUMN IF NOT EXISTS original_amount DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS total_amount DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'completed',
ADD COLUMN IF NOT EXISTS metadata JSONB;

-- 2. Ensure savings_goals table has progress_percentage column
ALTER TABLE public.savings_goals 
ADD COLUMN IF NOT EXISTS progress_percentage DECIMAL(5,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'general',
ADD COLUMN IF NOT EXISTS priority INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS auto_transfer_enabled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS auto_transfer_amount DECIMAL(10,2) DEFAULT 0;

-- 3. Create smart_transfer_settings table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.smart_transfer_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  auto_save_enabled BOOLEAN DEFAULT false,
  round_up_enabled BOOLEAN DEFAULT true,
  percentage_save_enabled BOOLEAN DEFAULT false,
  percentage_save_rate DECIMAL(5,2) DEFAULT 5.00,
  daily_save_limit DECIMAL(10,2) DEFAULT 100.00,
  monthly_save_limit DECIMAL(10,2) DEFAULT 3000.00,
  preferred_savings_goal_id UUID,
  smart_suggestions_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- 4. Enable RLS on smart_transfer_settings if not already enabled
ALTER TABLE public.smart_transfer_settings ENABLE ROW LEVEL SECURITY;

-- 5. Drop existing policies and recreate them
DROP POLICY IF EXISTS "Users can view their own smart transfer settings" ON public.smart_transfer_settings;
DROP POLICY IF EXISTS "Users can manage their own smart transfer settings" ON public.smart_transfer_settings;

CREATE POLICY "Users can view their own smart transfer settings" 
ON public.smart_transfer_settings 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own smart transfer settings" 
ON public.smart_transfer_settings 
FOR ALL 
USING (auth.uid() = user_id);

-- 6. Create transfer_analytics table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.transfer_analytics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  total_transfers INTEGER DEFAULT 0,
  total_amount DECIMAL(10,2) DEFAULT 0,
  auto_save_amount DECIMAL(10,2) DEFAULT 0,
  points_earned INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, date)
);

-- 7. Enable RLS on analytics table
ALTER TABLE public.transfer_analytics ENABLE ROW LEVEL SECURITY;

-- 8. Create RLS policies for transfer_analytics
DROP POLICY IF EXISTS "Users can view their own analytics" ON public.transfer_analytics;
DROP POLICY IF EXISTS "Users can manage their own analytics" ON public.transfer_analytics;

CREATE POLICY "Users can view their own analytics" 
ON public.transfer_analytics 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own analytics" 
ON public.transfer_analytics 
FOR ALL 
USING (auth.uid() = user_id);

-- 9. Ensure RLS policy exists for transfers table update
DROP POLICY IF EXISTS "Users can update their own transfers" ON public.transfers;
CREATE POLICY "Users can update their own transfers" 
ON public.transfers 
FOR UPDATE 
USING (auth.uid() = user_id);

-- 10. Create or replace function to update savings goal progress
CREATE OR REPLACE FUNCTION public.update_savings_goal_progress()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Update progress percentage
  IF NEW.target_amount > 0 THEN
    NEW.progress_percentage = LEAST(100, (NEW.current_amount / NEW.target_amount) * 100);
  ELSE
    NEW.progress_percentage = 0;
  END IF;
  
  -- Update timestamp
  NEW.updated_at = now();
  
  RETURN NEW;
END;
$$;

-- 11. Drop and recreate trigger for savings goal progress
DROP TRIGGER IF EXISTS update_savings_goal_progress_trigger ON public.savings_goals;
CREATE TRIGGER update_savings_goal_progress_trigger
BEFORE UPDATE ON public.savings_goals
FOR EACH ROW
EXECUTE FUNCTION public.update_savings_goal_progress();

-- 12. Update existing savings goals to have proper progress percentage
UPDATE public.savings_goals 
SET progress_percentage = CASE 
    WHEN target_amount > 0 THEN LEAST(100, (current_amount / target_amount) * 100)
    ELSE 0
END
WHERE progress_percentage IS NULL OR progress_percentage = 0;

-- 13. Update existing transfers to have proper total_amount and original_amount
UPDATE public.transfers 
SET 
  original_amount = COALESCE(original_amount, amount),
  total_amount = COALESCE(total_amount, amount + COALESCE(auto_save_amount, 0))
WHERE original_amount IS NULL OR total_amount IS NULL;

-- 14. Initialize smart transfer settings for existing users
INSERT INTO public.smart_transfer_settings (user_id)
SELECT DISTINCT user_id 
FROM public.profiles
WHERE user_id NOT IN (SELECT user_id FROM public.smart_transfer_settings)
ON CONFLICT (user_id) DO NOTHING;

-- 15. Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_transfers_user_date ON public.transfers(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transfers_goal ON public.transfers(to_savings_goal_id) WHERE to_savings_goal_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_transfer_analytics_user_date ON public.transfer_analytics(user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_savings_goals_user_active ON public.savings_goals(user_id, is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_smart_transfer_settings_user ON public.smart_transfer_settings(user_id);

-- 16. Create update_updated_at_column function if it doesn't exist
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 17. Add missing triggers for timestamps (check if they exist first)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger 
        WHERE tgname = 'update_smart_transfer_settings_updated_at' 
        AND tgrelid = 'public.smart_transfer_settings'::regclass
    ) THEN
        CREATE TRIGGER update_smart_transfer_settings_updated_at
        BEFORE UPDATE ON public.smart_transfer_settings
        FOR EACH ROW
        EXECUTE FUNCTION public.update_updated_at_column();
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger 
        WHERE tgname = 'update_transfer_analytics_updated_at' 
        AND tgrelid = 'public.transfer_analytics'::regclass
    ) THEN
        CREATE TRIGGER update_transfer_analytics_updated_at
        BEFORE UPDATE ON public.transfer_analytics
        FOR EACH ROW
        EXECUTE FUNCTION public.update_updated_at_column();
    END IF;
END $$;

-- 17. Create function to handle transfer analytics updates
CREATE OR REPLACE FUNCTION public.update_transfer_analytics()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  analytics_date DATE;
BEGIN
  analytics_date := CURRENT_DATE;
  
  -- Insert or update daily analytics
  INSERT INTO public.transfer_analytics (
    user_id,
    date,
    total_transfers,
    total_amount,
    auto_save_amount,
    points_earned
  ) VALUES (
    NEW.user_id,
    analytics_date,
    1,
    COALESCE(NEW.total_amount, NEW.amount),
    COALESCE(NEW.auto_save_amount, 0),
    COALESCE(NEW.points_earned, 0)
  )
  ON CONFLICT (user_id, date)
  DO UPDATE SET
    total_transfers = transfer_analytics.total_transfers + 1,
    total_amount = transfer_analytics.total_amount + COALESCE(NEW.total_amount, NEW.amount),
    auto_save_amount = transfer_analytics.auto_save_amount + COALESCE(NEW.auto_save_amount, 0),
    points_earned = transfer_analytics.points_earned + COALESCE(NEW.points_earned, 0),
    updated_at = now();
  
  RETURN NEW;
END;
$$;

-- 18. Create trigger to update analytics on new transfers
DROP TRIGGER IF EXISTS update_transfer_analytics_trigger ON public.transfers;
CREATE TRIGGER update_transfer_analytics_trigger
AFTER INSERT ON public.transfers
FOR EACH ROW
EXECUTE FUNCTION public.update_transfer_analytics();

-- Success message
SELECT 'Database schema has been successfully updated! All tables, columns, triggers, and policies are now properly configured.' AS status;
