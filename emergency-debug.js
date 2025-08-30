// EMERGENCY DIAGNOSTIC - Paste this in browser console
// Go to http://localhost:8081, open F12 console, paste this entire script

console.log('🚨 EMERGENCY DIAGNOSTIC STARTING...');

async function emergencyDiagnostic() {
    try {
        console.log('1️⃣ Checking Supabase availability...');
        if (!window.supabase) {
            console.error('❌ CRITICAL: window.supabase not available!');
            return;
        }
        console.log('✅ Supabase available');
        
        console.log('2️⃣ Checking authentication...');
        const { data: { user }, error: authError } = await window.supabase.auth.getUser();
        
        if (authError) {
            console.error('❌ CRITICAL: Auth error:', authError);
            return;
        }
        
        if (!user) {
            console.error('❌ CRITICAL: No user - please login first!');
            return;
        }
        
        console.log('✅ User authenticated:', user.id);
        
        console.log('3️⃣ Checking savings goals...');
        const { data: goals, error: goalsError } = await window.supabase
            .from('savings_goals')
            .select('*')
            .eq('user_id', user.id)
            .eq('is_active', true);
        
        if (goalsError) {
            console.error('❌ CRITICAL: Goals error:', goalsError);
            return;
        }
        
        if (!goals || goals.length === 0) {
            console.error('❌ CRITICAL: No savings goals found!');
            console.log('💡 Create a savings goal first: Go to Savings tab and create one');
            return;
        }
        
        console.log('✅ Found savings goals:', goals.length);
        
        console.log('4️⃣ Testing simple transfer...');
        
        const simpleTransferData = {
            amount: 5,
            transfer_type: 'manual',
            to_savings_goal_id: goals[0].id,
            auto_save_enabled: false
        };
        
        console.log('📤 Sending data:', simpleTransferData);
        
        const startTime = performance.now();
        const { data, error } = await window.supabase.functions.invoke('process-transfer', {
            body: simpleTransferData
        });
        const endTime = performance.now();
        
        console.log(`⏱️ Function call took: ${endTime - startTime}ms`);
        console.log('📥 Raw response data:', data);
        console.log('📥 Raw response error:', error);
        
        // Deep analysis of the response
        if (error) {
            console.error('🔴 FUNCTION ERROR DETAILS:');
            console.error('Error type:', typeof error);
            console.error('Error message:', error.message);
            console.error('Error stack:', error.stack);
            console.error('Full error object:', JSON.stringify(error, null, 2));
            
            if (error.message?.includes('Failed to fetch')) {
                console.error('🌐 NETWORK ISSUE: Function might not be accessible');
            }
            if (error.message?.includes('JSON')) {
                console.error('📄 JSON PARSING ISSUE: Function response malformed');
            }
            if (error.message?.includes('401') || error.message?.includes('403')) {
                console.error('🔐 AUTHENTICATION ISSUE: Function access denied');
            }
            
        } else if (data) {
            console.log('🟢 FUNCTION RESPONSE ANALYSIS:');
            console.log('Data type:', typeof data);
            console.log('Data keys:', Object.keys(data));
            console.log('Success flag:', data.success);
            console.log('Error message:', data.error);
            console.log('Points earned:', data.points_earned);
            
            if (data.success) {
                console.log('🎉 TRANSFER WAS SUCCESSFUL!');
            } else {
                console.error('🔴 TRANSFER FAILED WITH MESSAGE:', data.error);
            }
        }
        
        console.log('5️⃣ Testing debug-transfer function...');
        const { data: debugData, error: debugError } = await window.supabase.functions.invoke('debug-transfer', {
            body: simpleTransferData
        });
        
        console.log('🔍 Debug response data:', debugData);
        console.log('🔍 Debug response error:', debugError);
        
    } catch (exception) {
        console.error('🚨 EMERGENCY DIAGNOSTIC EXCEPTION:', exception);
        console.error('Exception type:', typeof exception);
        console.error('Exception message:', exception.message);
        console.error('Exception stack:', exception.stack);
    }
    
    console.log('🚨 EMERGENCY DIAGNOSTIC COMPLETE');
}

// Check if we're on the right domain
if (window.location.hostname === 'localhost') {
    console.log('✅ Running on localhost - starting diagnostic...');
    emergencyDiagnostic();
} else {
    console.log('⚠️ Not on localhost - make sure you\'re on http://localhost:8081');
}

// Also provide manual test function
window.testTransferNow = async () => {
    console.log('🧪 MANUAL TEST STARTING...');
    
    const { data: { user } } = await window.supabase.auth.getUser();
    const { data: goals } = await window.supabase.from('savings_goals').select('id').eq('user_id', user.id).limit(1);
    
    if (!goals?.[0]) {
        console.error('❌ No goals found');
        return;
    }
    
    const { data, error } = await window.supabase.functions.invoke('process-transfer', {
        body: {
            amount: 10,
            transfer_type: 'manual',
            to_savings_goal_id: goals[0].id,
            auto_save_enabled: false
        }
    });
    
    console.log('🧪 MANUAL TEST RESULT:');
    console.log('Data:', data);
    console.log('Error:', error);
    console.log('Success:', data?.success ? '✅ YES' : '❌ NO');
};

console.log('💡 You can also run: testTransferNow() manually');
