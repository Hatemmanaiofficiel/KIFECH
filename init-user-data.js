// User Data Initialization Script
// Run this in browser console to ensure all required records exist

async function initializeUserData() {
    console.log('🚀 INITIALIZING USER DATA...');
    
    try {
        // Check authentication
        const { data: { user }, error: authError } = await window.supabase.auth.getUser();
        
        if (authError || !user) {
            console.error('❌ Authentication failed:', authError);
            console.log('Please login first, then run this script again');
            return;
        }
        
        console.log('✅ User authenticated:', user.id);
        
        // 1. Check/create profile
        console.log('1️⃣ Checking profile...');
        const { data: profile, error: profileError } = await window.supabase
            .from('profiles')
            .select('*')
            .eq('user_id', user.id)
            .single();
            
        if (profileError && profileError.code === 'PGRST116') {
            // Profile doesn't exist, create one
            const { error: createProfileError } = await window.supabase
                .from('profiles')
                .insert({
                    user_id: user.id,
                    first_name: 'User',
                    last_name: 'Test'
                });
                
            if (createProfileError) {
                console.error('❌ Failed to create profile:', createProfileError);
            } else {
                console.log('✅ Profile created');
            }
        } else if (profileError) {
            console.error('❌ Profile check error:', profileError);
        } else {
            console.log('✅ Profile exists');
        }
        
        // 2. Check/create achievements
        console.log('2️⃣ Checking achievements...');
        const { data: achievements, error: achievementsError } = await window.supabase
            .from('achievements')
            .select('*')
            .eq('user_id', user.id)
            .single();
            
        if (achievementsError && achievementsError.code === 'PGRST116') {
            // Achievements don't exist, create them
            const { error: createAchievementsError } = await window.supabase
                .from('achievements')
                .insert({
                    user_id: user.id,
                    total_points: 0,
                    total_savings: 0,
                    current_streak: 0,
                    longest_streak: 0,
                    spin_count: 0
                });
                
            if (createAchievementsError) {
                console.error('❌ Failed to create achievements:', createAchievementsError);
            } else {
                console.log('✅ Achievements created');
            }
        } else if (achievementsError) {
            console.error('❌ Achievements check error:', achievementsError);
        } else {
            console.log('✅ Achievements exist');
        }
        
        // 3. Check savings goals
        console.log('3️⃣ Checking savings goals...');
        const { data: savingsGoals, error: goalsError } = await window.supabase
            .from('savings_goals')
            .select('*')
            .eq('user_id', user.id)
            .eq('is_active', true);
            
        if (goalsError) {
            console.error('❌ Savings goals check error:', goalsError);
        } else if (!savingsGoals || savingsGoals.length === 0) {
            console.log('⚠️ No savings goals found - creating a default one');
            const { error: createGoalError } = await window.supabase
                .from('savings_goals')
                .insert({
                    user_id: user.id,
                    goal_description: 'My First Savings Goal',
                    target_amount: 500,
                    current_amount: 0,
                    daily_save_amount: 5,
                    is_active: true
                });
                
            if (createGoalError) {
                console.error('❌ Failed to create savings goal:', createGoalError);
            } else {
                console.log('✅ Default savings goal created');
            }
        } else {
            console.log(`✅ Found ${savingsGoals.length} savings goals`);
        }
        
        // 4. Test function access
        console.log('4️⃣ Testing function access...');
        
        // Get updated goals list
        const { data: updatedGoals } = await window.supabase
            .from('savings_goals')
            .select('id')
            .eq('user_id', user.id)
            .eq('is_active', true)
            .limit(1);
            
        if (updatedGoals && updatedGoals.length > 0) {
            // Test simple-test-transfer
            console.log('🧪 Testing simple-test-transfer...');
            const { data: testData, error: testError } = await window.supabase.functions.invoke('simple-test-transfer', {
                body: {
                    amount: 1,
                    to_savings_goal_id: updatedGoals[0].id
                }
            });
            
            if (testError) {
                console.error('❌ Simple test transfer error:', testError);
            } else if (testData?.success) {
                console.log('✅ Simple test transfer works!');
            } else {
                console.log('⚠️ Simple test transfer returned:', testData);
            }
            
            // Test generate-suggestions
            console.log('🧪 Testing generate-suggestions...');
            const { data: suggestData, error: suggestError } = await window.supabase.functions.invoke('generate-suggestions', {
                body: {}
            });
            
            if (suggestError) {
                console.error('❌ Generate suggestions error:', suggestError);
            } else if (suggestData?.success) {
                console.log('✅ Generate suggestions works!');
            } else {
                console.log('⚠️ Generate suggestions returned:', suggestData);
            }
        }
        
        console.log('🎉 USER DATA INITIALIZATION COMPLETE!');
        console.log('Now try using the app - transfers and suggestions should work');
        
    } catch (error) {
        console.error('❌ Initialization error:', error);
    }
}

// Auto-run the initialization
initializeUserData();
