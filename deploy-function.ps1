# Deploy Process-Transfer Function Script
# Run this in PowerShell after ensuring Supabase CLI is installed and logged in

Write-Host "🚀 Deploying Process-Transfer Function..." -ForegroundColor Green
Write-Host "📂 Current directory: $(Get-Location)" -ForegroundColor Yellow

# Check if supabase CLI is installed
try {
    $supabaseVersion = supabase --version
    Write-Host "✅ Supabase CLI found: $supabaseVersion" -ForegroundColor Green
}
catch {
    Write-Host "❌ ERROR: Supabase CLI not found!" -ForegroundColor Red
    Write-Host "Install it from: https://supabase.com/docs/guides/cli/getting-started" -ForegroundColor Yellow
    exit 1
}

# Check if logged in to Supabase
Write-Host "🔑 Checking Supabase authentication..." -ForegroundColor Cyan
try {
    $authStatus = supabase auth status
    Write-Host "✅ Supabase authentication OK" -ForegroundColor Green
}
catch {
    Write-Host "❌ ERROR: Not logged in to Supabase" -ForegroundColor Red
    Write-Host "Please run: supabase login" -ForegroundColor Yellow
    exit 1
}

# Check if process-transfer function exists
$functionPath = "supabase/functions/process-transfer/index.ts"
if (Test-Path $functionPath) {
    Write-Host "✅ Found process-transfer function at: $functionPath" -ForegroundColor Green
} else {
    Write-Host "❌ ERROR: Process-transfer function not found at: $functionPath" -ForegroundColor Red
    exit 1
}

# Deploy the function
Write-Host "📦 Deploying process-transfer function..." -ForegroundColor Cyan
try {
    $deployResult = supabase functions deploy process-transfer
    Write-Host "✅ Function deployed successfully!" -ForegroundColor Green
    Write-Host $deployResult -ForegroundColor White
}
catch {
    Write-Host "❌ ERROR: Function deployment failed!" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "🎉 DEPLOYMENT COMPLETE!" -ForegroundColor Green
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Run the database migration in Supabase SQL Editor" -ForegroundColor White
Write-Host "2. Use the verify-smart-saving.js script to test everything" -ForegroundColor White
Write-Host "3. Test transfers in your application" -ForegroundColor White
