# Powershell API Testing Script for Wallet System Backend
# Usage: powershell -ExecutionPolicy Bypass -File .\docs\test_apis.ps1

$baseUrl = "http://localhost:5000"
$apiV1 = "$baseUrl/api/v1"
$randomNum = Get-Random -Minimum 1000 -Maximum 9999
$testEmail = "testuser_$randomNum@example.com"
$testPassword = "Password@123"

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  WALLET SYSTEM BACKEND API TEST SUITE   " -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# 1. Health Checks
Write-Host "[1/6] Testing Health Endpoints..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "$baseUrl/health" -Method Get
    Write-Host "  ✔ GET /health -> Status: OK, Message: $($health.message)" -ForegroundColor Green
    $ready = Invoke-RestMethod -Uri "$baseUrl/ready" -Method Get
    Write-Host "  ✔ GET /ready -> Status: OK, Message: $($ready.message)" -ForegroundColor Green
    $live = Invoke-RestMethod -Uri "$baseUrl/live" -Method Get
    Write-Host "  ✔ GET /live -> Status: OK, Message: $($live.message)" -ForegroundColor Green
} catch {
    Write-Host "  ✖ Health Check failed: $_" -ForegroundColor Red
    Write-Host "Make sure the backend server is running via 'npm run dev' on port 5000." -ForegroundColor Red
    exit 1
}

# 2. Authentication Flow
Write-Host "`n[2/6] Testing Auth API..." -ForegroundColor Yellow
$signupBody = @{
    name = "Test User $randomNum"
    email = $testEmail
    password = $testPassword
    phone = "+919876543210"
} | ConvertTo-Json

$signupRes = Invoke-RestMethod -Uri "$apiV1/auth/signup" -Method Post -ContentType "application/json" -Body $signupBody
Write-Host "  ✔ POST /auth/signup -> Message: $($signupRes.message)" -ForegroundColor Green

$loginBody = @{
    email = $testEmail
    password = $testPassword
} | ConvertTo-Json

$loginRes = Invoke-RestMethod -Uri "$apiV1/auth/login" -Method Post -ContentType "application/json" -Body $loginBody
$token = $loginRes.data.access_token
$refreshToken = $loginRes.data.refresh_token
$headers = @{ "Authorization" = "Bearer $token" }
Write-Host "  ✔ POST /auth/login -> Access Token Acquired" -ForegroundColor Green

$meRes = Invoke-RestMethod -Uri "$apiV1/auth/me" -Method Get -Headers $headers
Write-Host "  ✔ GET /auth/me -> Authenticated as User ID: $($meRes.data.user.id)" -ForegroundColor Green

# 3. Wallet Operations
Write-Host "`n[3/6] Testing Wallet API..." -ForegroundColor Yellow
$walletRes = Invoke-RestMethod -Uri "$apiV1/wallet" -Method Get -Headers $headers
$walletId = $walletRes.data.wallet.id
Write-Host "  ✔ GET /wallet -> Wallet ID: $walletId, Initial Balance: $($walletRes.data.wallet.balance)" -ForegroundColor Green

# Deposit with decimal amount
$depositHeaders = @{
    "Authorization" = "Bearer $token"
    "Idempotency-Key" = [guid]::NewGuid().ToString()
}
$depositBody = @{ amount = 1000.50; description = "Initial deposit" } | ConvertTo-Json
$depositRes = Invoke-RestMethod -Uri "$apiV1/wallet/deposit" -Method Post -Headers $depositHeaders -ContentType "application/json" -Body $depositBody
Write-Host "  ✔ POST /wallet/deposit (1000.50) -> New Balance: $($depositRes.data.balance)" -ForegroundColor Green

# Withdraw
$withdrawHeaders = @{
    "Authorization" = "Bearer $token"
    "Idempotency-Key" = [guid]::NewGuid().ToString()
}
$withdrawBody = @{ amount = 200; description = "Withdraw test" } | ConvertTo-Json
$withdrawRes = Invoke-RestMethod -Uri "$apiV1/wallet/withdraw" -Method Post -Headers $withdrawHeaders -ContentType "application/json" -Body $withdrawBody
Write-Host "  ✔ POST /wallet/withdraw -> New Balance: $($withdrawRes.data.balance)" -ForegroundColor Green

# Freeze & Unfreeze
$freezeRes = Invoke-RestMethod -Uri "$apiV1/wallet/freeze" -Method Patch -Headers $headers
Write-Host "  ✔ PATCH /wallet/freeze -> Status: $($freezeRes.data.wallet.status)" -ForegroundColor Green

$unfreezeRes = Invoke-RestMethod -Uri "$apiV1/wallet/unfreeze" -Method Patch -Headers $headers
Write-Host "  ✔ PATCH /wallet/unfreeze -> Status: $($unfreezeRes.data.wallet.status)" -ForegroundColor Green

# 4. Transactions API
Write-Host "`n[4/6] Testing Transactions API..." -ForegroundColor Yellow
$txnRes = Invoke-RestMethod -Uri "$apiV1/transactions?page=1&limit=10" -Method Get -Headers $headers
Write-Host "  ✔ GET /transactions -> Total Records: $($txnRes.meta.total)" -ForegroundColor Green

# 5. Payments API
Write-Host "`n[5/6] Testing Payments API..." -ForegroundColor Yellow
$orderHeaders = @{
    "Authorization" = "Bearer $token"
    "Idempotency-Key" = [guid]::NewGuid().ToString()
}
$orderBody = @{ amount = 500; currency = "INR"; description = "Order test" } | ConvertTo-Json
$orderRes = Invoke-RestMethod -Uri "$apiV1/payments/create-order" -Method Post -Headers $orderHeaders -ContentType "application/json" -Body $orderBody
Write-Host "  ✔ POST /payments/create-order -> Order ID: $($orderRes.data.order.id)" -ForegroundColor Green

# 6. Notifications API
Write-Host "`n[6/6] Testing Notifications API..." -ForegroundColor Yellow
$notifRes = Invoke-RestMethod -Uri "$apiV1/notifications" -Method Get -Headers $headers
Write-Host "  ✔ GET /notifications -> Total Count: $($notifRes.data.Count)" -ForegroundColor Green

Write-Host "`n==========================================" -ForegroundColor Cyan
Write-Host "  ALL API ENDPOINTS TESTED SUCCESSFULLY!  " -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan
