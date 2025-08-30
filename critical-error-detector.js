// CRITICAL ERROR DETECTOR
// This script checks for all potential issues causing the transfer failures
// Paste this in browser console (F12) on http://localhost:8081

console.log('🔍 CRITICAL ERROR DETECTION STARTING...');

async function detectCriticalErrors() {
    const errors = [];
    const warnings = [];
    const info = [];
    
    try {
        // 1. Check Supabase client availability
        console.log('1️⃣ Checking Supabase client...');
        if (!window.supabase) {
            errors.push('❌ CRITICAL: window.supabase is undefined');
            return { errors, warnings, info };
        }
        
        // Check Supabase client configuration
        const supabaseUrl = window.supabase.supabaseUrl;
        const supabaseKey = window.supabase.supabaseKey;
        
        if (!supabaseUrl || !supabaseKey) {
            errors.push('❌ CRITICAL: Supabase client missing URL or key');
        } else {
            info.push(`✅ Supabase URL: ${supabaseUrl}`);
            info.push(`✅ Supabase Key: ${supabaseKey.substring(0, 20)}...`);
        }
        
        // 2. Check authentication
        console.log('2️⃣ Checking authentication...');
        const { data: { user }, error: authError } = await window.supabase.auth.getUser();
        
        if (authError) {
            errors.push(`❌ CRITICAL: Auth error - ${authError.message}`);
            return { errors, warnings, info };
        }
        
        if (!user) {
            errors.push('❌ CRITICAL: No authenticated user found');
            return { errors, warnings, info };
        }
        
        info.push(`✅ User authenticated: ${user.id}`);
        info.push(`✅ User email: ${user.email}`);
        
        // 3. Check each table access
        console.log('3️⃣ Checking database table access...');
        
        const tables = [
            { name: 'profiles', required: false },
            { name: 'achievements', required: true },
            { name: 'savings_goals', required: true },
            { name: 'transfers', required: true },
            { name: 'credit_cards', required: false },
            { name: 'daily_suggestions', required: false }
        ];
        
        for (const table of tables) {
            try {
                const { data, error } = await window.supabase
                    .from(table.name)
                    .select('*')
                    .eq('user_id', user.id)
                    .limit(1);
                
                if (error) {
                    if (table.required) {
                        errors.push(`❌ CRITICAL: ${table.name} table error - ${error.message}`);
                    } else {
                        warnings.push(`⚠️ WARNING: ${table.name} table error - ${error.message}`);
                    }
                } else {
                    info.push(`✅ ${table.name} table accessible (${data?.length || 0} records)`);
                    
                    // Special check for required data
                    if (table.name === 'savings_goals' && (!data || data.length === 0)) {
                        errors.push('❌ CRITICAL: No savings goals found - create at least one');
                    }
                }
            } catch (tableError) {
                errors.push(`❌ CRITICAL: ${table.name} table exception - ${tableError.message}`);
            }
        }
        
        // 4. Check function availability
        console.log('4️⃣ Testing edge functions...');
        
        const functions = [
            { name: 'simple-test-transfer', required: false },
            { name: 'process-transfer', required: true },
            { name: 'generate-suggestions', required: true },
            { name: 'debug-transfer', required: false }
        ];
        
        for (const func of functions) {
            try {
                const startTime = performance.now();
                const { data, error } = await window.supabase.functions.invoke(func.name, {
                    body: { test: true, amount: 1 }
                });
                const duration = Math.round(performance.now() - startTime);
                
                if (error) {
                    if (func.required) {
                        errors.push(`❌ CRITICAL: ${func.name} function error - ${error.message}`);
                    } else {
                        warnings.push(`⚠️ WARNING: ${func.name} function error - ${error.message}`);
                    }
                    
                    // Detailed error analysis
                    if (error.message?.includes('Failed to fetch')) {
                        errors.push(`❌ NETWORK: ${func.name} - Function not accessible (may not be deployed)`);
                    }
                    if (error.message?.includes('401') || error.message?.includes('403')) {
                        errors.push(`❌ AUTH: ${func.name} - Authentication/authorization failed`);
                    }
                    if (error.message?.includes('500')) {
                        errors.push(`❌ SERVER: ${func.name} - Internal server error`);
                    }
                } else {
                    info.push(`✅ ${func.name} function accessible (${duration}ms)`);
                    
                    if (data?.error) {
                        warnings.push(`⚠️ ${func.name} returned error: ${data.error}`);
                    }
                }
            } catch (funcError) {
                errors.push(`❌ CRITICAL: ${func.name} exception - ${funcError.message}`);
            }
            
            // Wait between function calls to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 500));
        }
        
        // 5. Check localStorage settings
        console.log('5️⃣ Checking localStorage settings...');
        
        const autoSaveEnabled = localStorage.getItem('autoSaveEnabled');
        info.push(`📱 localStorage autoSaveEnabled: ${autoSaveEnabled}`);
        
        if (autoSaveEnabled === null) {
            warnings.push('⚠️ autoSaveEnabled not set in localStorage - defaulting to false');
        }
        
        // 6. Check for specific error patterns
        console.log('6️⃣ Checking for known error patterns...');
        
        // Test a basic transfer to see exact error
        const { data: goals } = await window.supabase
            .from('savings_goals')
            .select('id')
            .eq('user_id', user.id)
            .eq('is_active', true)
            .limit(1);
            
        if (goals && goals.length > 0) {
            console.log('🧪 Testing actual transfer...');
            
            try {
                const { data: transferResult, error: transferError } = await window.supabase.functions.invoke('process-transfer', {
                    body: {
                        amount: 1,
                        transfer_type: 'manual',
                        to_savings_goal_id: goals[0].id,
                        auto_save_enabled: false
                    }
                });
                
                if (transferError) {
                    errors.push(`❌ TRANSFER ERROR: ${transferError.message}`);
                    console.error('Transfer error details:', transferError);
                } else if (transferResult?.success) {
                    info.push('✅ Test transfer succeeded!');
                } else {
                    errors.push(`❌ TRANSFER FAILED: ${transferResult?.error || 'Unknown error'}`);
                    console.error('Transfer failure details:', transferResult);
                }
            } catch (transferException) {
                errors.push(`❌ TRANSFER EXCEPTION: ${transferException.message}`);
                console.error('Transfer exception details:', transferException);
            }
        }
        
    } catch (mainError) {
        errors.push(`❌ MAIN ERROR: ${mainError.message}`);
    }
    
    return { errors, warnings, info };
}

// Run the detection and display results
detectCriticalErrors().then(results => {
    console.log('\n🔍 === CRITICAL ERROR DETECTION RESULTS ===');
    
    if (results.errors.length > 0) {
        console.log('\n💥 CRITICAL ERRORS FOUND:');
        results.errors.forEach(error => console.error(error));
    }
    
    if (results.warnings.length > 0) {
        console.log('\n⚠️ WARNINGS:');
        results.warnings.forEach(warning => console.warn(warning));
    }
    
    if (results.info.length > 0) {
        console.log('\n✅ WORKING COMPONENTS:');
        results.info.forEach(info => console.log(info));
    }
    
    console.log('\n🎯 === DIAGNOSIS ===');
    
    if (results.errors.length === 0) {
        console.log('🎉 No critical errors found! Your app should be working.');
        console.log('💡 Try the transfer or suggestions features now.');
    } else {
        console.log('🚨 Found ' + results.errors.length + ' critical error(s) that need to be fixed.');
        console.log('🔧 Focus on fixing the CRITICAL errors first.');
        
        // Provide specific advice
        if (results.errors.some(e => e.includes('No savings goals'))) {
            console.log('💡 SOLUTION: Go to Savings tab and create a savings goal first');
        }
        
        if (results.errors.some(e => e.includes('function error'))) {
            console.log('💡 SOLUTION: Edge functions may not be deployed correctly');
        }
        
        if (results.errors.some(e => e.includes('table error'))) {
            console.log('💡 SOLUTION: Database permissions or schema issues');
        }
    }
    
    console.log('\n🔍 === END DETECTION ===');
});

console.log('💡 Detection running... Please wait for results...');
