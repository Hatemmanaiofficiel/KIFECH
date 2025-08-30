// COMPREHENSIVE DEBUG SCRIPT FOR TRANSFER ISSUES
// Copy this entire script and paste it in browser console (F12 -> Console tab)
// Then run: debugTransferIssue()

async function debugTransferIssue() {
  console.log('🔍 === COMPREHENSIVE TRANSFER DEBUG STARTING ===');
  console.log('⏰ Current time:', new Date().toISOString());
  
  // Step 1: Check if Supabase is available
  console.log('\n1️⃣ === CHECKING SUPABASE CONNECTION ===');
  if (!window.supabase) {
    console.error('❌ CRITICAL: window.supabase is not available!');
    console.log('Make sure you\'re on the right page with Supabase initialized');
    return;
  }
  console.log('✅ Supabase client available');
  
  // Step 2: Check authentication
  console.log('\n2️⃣ === CHECKING AUTHENTICATION ===');
  const { data: { user }, error: authError } = await window.supabase.auth.getUser();
  
  if (authError) {
    console.error('❌ CRITICAL: Authentication error:', authError);
    return;
  }
  
  if (!user) {
    console.error('❌ CRITICAL: No authenticated user found!');
    console.log('Please log in first, then run this script again');
    return;
  }
  
  console.log('✅ User authenticated:', user.id);
  console.log('📧 User email:', user.email);
  
  // Step 3: Check localStorage auto-save setting
  console.log('\n3️⃣ === CHECKING AUTO-SAVE SETTING ===');
  const autoSaveEnabled = localStorage.getItem('autoSaveEnabled');
  console.log('💾 LocalStorage autoSaveEnabled:', autoSaveEnabled);
  console.log('🔧 Parsed as boolean:', autoSaveEnabled === 'true');
  
  // Step 4: Check savings goals
  console.log('\n4️⃣ === CHECKING SAVINGS GOALS ===');
  const { data: savingsGoals, error: goalsError } = await window.supabase
    .from('savings_goals')
    .select('*')
    .eq('user_id', user.id)
    .eq('is_active', true);
    
  if (goalsError) {
    console.error('❌ CRITICAL: Error fetching savings goals:', goalsError);
    return;
  }
  
  if (!savingsGoals || savingsGoals.length === 0) {
    console.error('❌ CRITICAL: No active savings goals found!');
    console.log('Please create a savings goal first');
    return;
  }
  
  console.log('✅ Found', savingsGoals.length, 'savings goal(s):');
  savingsGoals.forEach((goal, index) => {
    console.log(`  Goal ${index + 1}: "${goal.goal_description}" - $${goal.current_amount}/$${goal.target_amount} (ID: ${goal.id})`);
  });
  
  // Step 5: Test both edge functions
  console.log('\n5️⃣ === TESTING EDGE FUNCTIONS ===');
  
  const testAmount = 10.50;
  const selectedGoal = savingsGoals[0];
  
  console.log(`🎯 Using goal: "${selectedGoal.goal_description}" (${selectedGoal.id})`);
  console.log(`💰 Test amount: $${testAmount}`);
  
  // Test process-transfer function
  console.log('\n📋 Testing process-transfer function...');
  const transferData = {
    amount: testAmount,
    transfer_type: 'manual',
    to_savings_goal_id: selectedGoal.id,
    auto_save_enabled: false
  };
  
  console.log('📤 Payload:', JSON.stringify(transferData, null, 2));
  
  try {
    const response = await window.supabase.functions.invoke('process-transfer', {
      body: transferData
    });
    
    console.log('📥 Raw response:', response);
    console.log('📊 Response data:', response.data);
    console.log('⚠️ Response error:', response.error);
    
    if (response.error) {
      console.error('❌ FUNCTION ERROR:', JSON.stringify(response.error, null, 2));
    }
    
    if (response.data?.success) {
      console.log('✅ Transfer successful!');
      console.log('🎉 Points earned:', response.data.points_earned);
    } else {
      console.error('❌ Transfer failed:', response.data?.error || 'Unknown error');
    }
    
  } catch (functionError) {
    console.error('❌ FUNCTION CALL EXCEPTION:', functionError);
    console.error('Stack trace:', functionError.stack);
  }
  
  // Step 6: Check recent transfers
  console.log('\n6️⃣ === CHECKING RECENT TRANSFERS ===');
  const { data: recentTransfers, error: transfersError } = await window.supabase
    .from('transfers')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(5);
    
  if (transfersError) {
    console.error('❌ Error fetching transfers:', transfersError);
  } else {
    console.log('📋 Recent transfers:', recentTransfers?.length || 0, 'found');
    recentTransfers?.forEach((transfer, index) => {
      console.log(`  Transfer ${index + 1}: $${transfer.amount} on ${transfer.created_at}`);
    });
  }
  
  console.log('\n🏁 === DEBUG COMPLETE ===');
  console.log('If you see any ❌ CRITICAL errors above, those need to be fixed first!');
}

// Helper function to quickly test a transfer
async function quickTest(amount = 5.25) {
  console.log(`🚀 Quick test: Transferring $${amount}...`);
  
  const { data: { user } } = await window.supabase.auth.getUser();
  const { data: goals } = await window.supabase.from('savings_goals').select('id').eq('user_id', user.id).eq('is_active', true).limit(1);
  
  if (!goals?.[0]) {
    console.error('❌ No savings goal found');
    return;
  }
  
  const { data, error } = await window.supabase.functions.invoke('process-transfer', {
    body: {
      amount,
      transfer_type: 'manual',
      to_savings_goal_id: goals[0].id,
      auto_save_enabled: false
    }
  });
  
  console.log('Result:', data?.success ? '✅ Success' : '❌ Failed', data, error);
}

// Auto-run the debug
console.log('🎬 Starting comprehensive debug...');
console.log('💡 TIP: You can also run quickTest() or quickTest(15.75) for simple tests');
debugTransferIssue();
