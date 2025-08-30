// SMART SAVING SYSTEM VERIFICATION SCRIPT
// Copy this entire script and paste it in browser console (F12 → Console tab)
// Then run: verifySmartSavingSystem()

async function verifySmartSavingSystem() {
  console.log('🔍 === SMART SAVING SYSTEM VERIFICATION ===');
  console.log('⏰ Started at:', new Date().toISOString());
  
  const results = {
    auth: false,
    database: false,
    function: false,
    frontend: false,
    errors: []
  };
  
  try {
    // 1. Check Authentication
    console.log('\n1️⃣ Checking Authentication...');
    if (!window.supabase) {
      results.errors.push('❌ CRITICAL: Supabase client not found');
      return results;
    }
    
    const { data: { user }, error: authError } = await window.supabase.auth.getUser();
    if (authError || !user) {
      results.errors.push('❌ CRITICAL: Not authenticated');
      return results;
    }
    
    console.log('✅ Authenticated as:', user.email);
    results.auth = true;
    
    // 2. Check Database Tables
    console.log('\n2️⃣ Checking Database Tables...');
    
    // Check smart_transfer_settings table
    const { data: settings, error: settingsError } = await window.supabase
      .from('smart_transfer_settings')
      .select('*')
      .eq('user_id', user.id)
      .limit(1);
      
    if (settingsError) {
      results.errors.push(`❌ smart_transfer_settings table issue: ${settingsError.message}`);
    } else {
      console.log('✅ smart_transfer_settings table accessible');
    }
    
    // Check transfer_analytics table
    const { data: analytics, error: analyticsError } = await window.supabase
      .from('transfer_analytics')
      .select('*')
      .eq('user_id', user.id)
      .limit(1);
      
    if (analyticsError) {
      results.errors.push(`❌ transfer_analytics table issue: ${analyticsError.message}`);
    } else {
      console.log('✅ transfer_analytics table accessible');
    }
    
    // Check transfers table columns
    const { data: transfers, error: transfersError } = await window.supabase
      .from('transfers')
      .select('auto_save_amount, smart_save_type, original_amount, total_amount')
      .eq('user_id', user.id)
      .limit(1);
      
    if (transfersError) {
      results.errors.push(`❌ transfers table columns missing: ${transfersError.message}`);
    } else {
      console.log('✅ transfers table has smart saving columns');
    }
    
    // Check savings_goals progress column
    const { data: goals, error: goalsError } = await window.supabase
      .from('savings_goals')
      .select('progress_percentage, priority, category')
      .eq('user_id', user.id)
      .limit(1);
      
    if (goalsError) {
      results.errors.push(`❌ savings_goals table columns missing: ${goalsError.message}`);
    } else {
      console.log('✅ savings_goals table has progress tracking columns');
    }
    
    if (results.errors.length === 0) {
      results.database = true;
    }
    
    // 3. Test Process-Transfer Function
    console.log('\n3️⃣ Testing Process-Transfer Function...');
    
    // Get a savings goal for testing
    const { data: testGoals, error: testGoalsError } = await window.supabase
      .from('savings_goals')
      .select('id, goal_description')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .limit(1);
      
    if (testGoalsError || !testGoals?.length) {
      results.errors.push('❌ No active savings goals found - create one first');
    } else {
      const testGoal = testGoals[0];
      console.log(`🎯 Using test goal: "${testGoal.goal_description}"`);
      
      // Test function call (small amount to avoid actual charge)
      const testTransfer = {
        amount: 1.50, // Small test amount
        transfer_type: 'manual',
        to_savings_goal_id: testGoal.id,
        auto_save_enabled: true // Test smart saving
      };
      
      console.log('📤 Testing function with:', testTransfer);
      
      try {
        const { data, error } = await window.supabase.functions.invoke('process-transfer', {
          body: testTransfer
        });
        
        if (error) {
          results.errors.push(`❌ Function error: ${error.message}`);
        } else if (data?.success) {
          console.log('✅ Function test successful');
          console.log('🎉 Points earned:', data.points_earned);
          results.function = true;
          
          // Check if transfer was recorded with smart saving data
          const { data: newTransfer } = await window.supabase
            .from('transfers')
            .select('auto_save_amount, smart_save_type, original_amount, total_amount')
            .eq('id', data.transfer.id)
            .single();
            
          if (newTransfer) {
            console.log('💰 Smart saving data:', {
              original: newTransfer.original_amount,
              autoSave: newTransfer.auto_save_amount,
              total: newTransfer.total_amount,
              type: newTransfer.smart_save_type
            });
          }
        } else {
          results.errors.push(`❌ Function failed: ${data?.error || 'Unknown error'}`);
        }
      } catch (funcError) {
        results.errors.push(`❌ Function call exception: ${funcError.message}`);
      }
    }
    
    // 4. Check Frontend Components
    console.log('\n4️⃣ Checking Frontend Components...');
    
    // Check if SmartTransferCard exists in DOM
    const smartTransferCard = document.querySelector('[data-testid="smart-transfer-card"]') || 
                              document.querySelector('div:has(> div:contains("Smart Transfer"))') ||
                              document.querySelector('div:contains("Smart Saving")');
                              
    if (smartTransferCard) {
      console.log('✅ Smart Transfer card found in DOM');
      results.frontend = true;
    } else {
      results.errors.push('❌ Smart Transfer card not found in DOM');
    }
    
    // Check localStorage for smart saving setting
    const smartSavingEnabled = localStorage.getItem('smart-saving-enabled');
    console.log('💾 Smart saving localStorage setting:', smartSavingEnabled);
    
    if (smartSavingEnabled !== null) {
      console.log('✅ Smart saving toggle state persisted');
    } else {
      console.log('ℹ️  Smart saving toggle not yet set by user');
    }
    
  } catch (error) {
    console.error('💥 Verification failed with exception:', error);
    results.errors.push(`Exception: ${error.message}`);
  }
  
  // 5. Final Report
  console.log('\n📋 === VERIFICATION SUMMARY ===');
  console.log(`✅ Authentication: ${results.auth ? 'PASS' : 'FAIL'}`);
  console.log(`✅ Database Schema: ${results.database ? 'PASS' : 'FAIL'}`);  
  console.log(`✅ Transfer Function: ${results.function ? 'PASS' : 'FAIL'}`);
  console.log(`✅ Frontend Components: ${results.frontend ? 'PASS' : 'FAIL'}`);
  
  if (results.errors.length > 0) {
    console.log('\n🚨 ISSUES FOUND:');
    results.errors.forEach(error => console.log(error));
  } else {
    console.log('\n🎉 ALL CHECKS PASSED! Smart saving system is working correctly.');
  }
  
  const overallStatus = results.auth && results.database && results.function;
  console.log(`\n🏁 OVERALL STATUS: ${overallStatus ? '✅ WORKING' : '❌ NEEDS FIXING'}`);
  
  return results;
}

// Helper function to test smart saving calculation
function testSmartSaving(amount = 8.50) {
  console.log(`\n🧮 Testing smart saving calculation for $${amount}:`);
  
  const decimalPart = amount - Math.floor(amount);
  console.log(`- Decimal part: ${decimalPart.toFixed(2)}`);
  
  if (decimalPart > 0) {
    const roundUpAmount = parseFloat((1 - decimalPart).toFixed(2));
    const totalAmount = amount + roundUpAmount;
    
    console.log(`- Smart save amount: $${roundUpAmount.toFixed(2)}`);
    console.log(`- Total transfer: $${totalAmount.toFixed(2)}`);
    console.log(`✅ Smart saving: $${amount} → $${totalAmount.toFixed(2)} (saves $${roundUpAmount.toFixed(2)})`);
  } else {
    console.log(`ℹ️  No smart saving for whole number amounts`);
  }
}

// Auto-run the verification
console.log('🎬 Running Smart Saving System Verification...');
console.log('💡 You can also run testSmartSaving(8.50) to test calculations');

verifySmartSavingSystem().then(results => {
  if (!results.auth || !results.database) {
    console.log('\n🔧 NEXT STEPS:');
    console.log('1. Run database migration in Supabase SQL Editor');
    console.log('2. Deploy process-transfer function: supabase functions deploy process-transfer');
    console.log('3. Refresh the page and try again');
  }
});
