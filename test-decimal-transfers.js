// Test script for decimal transfer amounts
// Run this in browser console (F12) on the main app page

async function testDecimalTransfers() {
  console.log('🔍 DECIMAL TRANSFER TESTS STARTING');
  
  // Get user and goals
  const { data: { user } } = await window.supabase.auth.getUser();
  if (!user) {
    console.error('❌ Not authenticated');
    return;
  }
  
  const { data: goals } = await window.supabase
    .from('savings_goals')
    .select('id, current_amount')
    .eq('user_id', user.id)
    .eq('is_active', true)
    .limit(1);
    
  if (!goals?.[0]) {
    console.error('❌ No savings goals found');
    return;
  }
  
  console.log('✅ User:', user.id);
  console.log('✅ Goal ID:', goals[0].id);
  console.log('✅ Current goal amount:', goals[0].current_amount);
  
  // Test cases for decimal amounts
  const testCases = [
    { amount: 10.50, auto_save: false, description: 'Decimal with auto-save OFF' },
    { amount: 15.75, auto_save: true, description: 'Decimal with auto-save ON' },
    { amount: 20.00, auto_save: false, description: 'Whole number with auto-save OFF' },
    { amount: 25, auto_save: true, description: 'Integer with auto-save ON' }
  ];
  
  for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i];
    console.log(`\n🧪 TEST ${i + 1}: ${testCase.description}`);
    console.log(`📊 Amount: ${testCase.amount}, Auto-save: ${testCase.auto_save}`);
    
    try {
      const { data, error } = await window.supabase.functions.invoke('process-transfer', {
        body: {
          amount: testCase.amount,
          transfer_type: 'manual',
          to_savings_goal_id: goals[0].id,
          auto_save_enabled: testCase.auto_save
        }
      });
      
      if (error) {
        console.error(`❌ Test ${i + 1} ERROR:`, error);
      } else if (data?.success) {
        console.log(`✅ Test ${i + 1} SUCCESS:`, {
          points: data.points_earned,
          message: data.message
        });
      } else {
        console.error(`❌ Test ${i + 1} FAILED:`, data?.error);
      }
      
      // Wait 1 second between tests
      await new Promise(resolve => setTimeout(resolve, 1000));
      
    } catch (err) {
      console.error(`❌ Test ${i + 1} EXCEPTION:`, err);
    }
  }
  
  // Check final goal amount
  const { data: finalGoals } = await window.supabase
    .from('savings_goals')
    .select('current_amount')
    .eq('id', goals[0].id)
    .single();
    
  console.log('\n📊 FINAL RESULTS:');
  console.log('Initial amount:', goals[0].current_amount);
  console.log('Final amount:', finalGoals?.current_amount);
  console.log('Difference:', finalGoals?.current_amount - goals[0].current_amount);
  
  console.log('🔍 DECIMAL TRANSFER TESTS COMPLETED');
}

// Auto-run
testDecimalTransfers();
