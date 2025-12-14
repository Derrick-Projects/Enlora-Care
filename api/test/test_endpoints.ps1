# api/test/test_endpoints.ps1
# PowerShell script to sanity-test API endpoints using a persistent web session

$base = 'http://localhost/Companion_Care/api'
$ws = New-Object Microsoft.PowerShell.Commands.WebRequestSession

Function Post-Json($url, $obj) {
    $json = $obj | ConvertTo-Json -Depth 10
    try {
        $resp = Invoke-RestMethod -Uri $url -Method Post -Body $json -ContentType 'application/json' -WebSession $ws -ErrorAction Stop
        return @{ok=$true; body=$resp}
    } catch {
        return @{ok=$false; error=$_.Exception.Response.StatusCode.Value__ ; message=$_.Exception.Message}
    }
}

Function Get-Json($url) {
    try {
        $resp = Invoke-RestMethod -Uri $url -Method Get -WebSession $ws -ErrorAction Stop
        return @{ok=$true; body=$resp}
    } catch {
        return @{ok=$false; error=$_.Exception.Response.StatusCode.Value__ ; message=$_.Exception.Message}
    }
}

Write-Host "Starting API sanity tests against $base`n"

# 1) Register a test user (may fail if user exists)
$email = "test+cli@companioncare.test"
$register = @{ name = "CLI Tester"; email = $email; password = "Password123!" }
$r = Post-Json "$base/auth/register.php" $register
Write-Host "Register response:" -ForegroundColor Cyan
$r.body | ConvertTo-Json | Write-Host

# 2) Login with the same user
$login = @{ email = $email; password = "Password123!" }
$l = Post-Json "$base/auth/login.php" $login
Write-Host "Login response:" -ForegroundColor Cyan
$l.body | ConvertTo-Json | Write-Host

# 3) Call /auth/me.php to get current user
$m = Get-Json "$base/auth/me.php"
Write-Host "Me response:" -ForegroundColor Cyan
if ($m.ok) { $m.body | ConvertTo-Json | Write-Host } else { Write-Host $m.message -ForegroundColor Yellow }

# 4) Save consents
$consent = @{ aiConsent = $true; healthDataConsent = $true; acknowledgeRisks = $true }
$c = Post-Json "$base/consent/save.php" $consent
Write-Host "Consent save response:" -ForegroundColor Cyan
$c.body | ConvertTo-Json | Write-Host

# 5) Logout
$lo = Post-Json "$base/auth/logout.php" @{}
Write-Host "Logout response:" -ForegroundColor Cyan
$lo.body | ConvertTo-Json | Write-Host

# 6) Call /auth/me.php again (should be unauthenticated)
$m2 = Get-Json "$base/auth/me.php"
Write-Host "Me after logout:" -ForegroundColor Cyan
if ($m2.ok) { $m2.body | ConvertTo-Json | Write-Host } else { Write-Host "Not authenticated (expected) -" $m2.message -ForegroundColor Yellow }

Write-Host "`nDone."