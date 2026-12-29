$ErrorActionPreference = 'Stop'
docker compose -f (Join-Path $PSScriptRoot 'compose.yaml') up -d piston
if ($LASTEXITCODE -ne 0) { throw 'Docker could not start Piston. Check that the Linux engine is running.' }

$api = 'http://127.0.0.1:2000/api/v2'
$deadline = (Get-Date).AddMinutes(1)
do {
    try { $null = Invoke-RestMethod "$api/runtimes" -TimeoutSec 3; break }
    catch {
        if ((Get-Date) -gt $deadline) { throw }
        Start-Sleep -Seconds 1
    }
} while ($true)

$packages = Invoke-RestMethod "$api/packages"
foreach ($runtime in @(
    @{language='node'; runLanguage='javascript'; version='18.15.0'; source='console.log(42)'},
    @{language='python'; runLanguage='python'; version='3.10.0'; source='print(42)'},
    @{language='java'; runLanguage='java'; version='15.0.2'; source='class Main { public static void main(String[] args) { System.out.println(42); } }'}
)) {
    $package = $packages | Where-Object { $_.language -eq $runtime.language -and $_.language_version -eq $runtime.version }
    if (!$package) { throw "Missing Piston package: $($runtime.language) $($runtime.version)" }
    if (!$package.installed) {
        $body = @{language=$runtime.language; version=$runtime.version} | ConvertTo-Json
        Invoke-RestMethod "$api/packages" -Method Post -ContentType 'application/json' -Body $body | Out-Null
    }
    $test = @{language=$runtime.runLanguage; version=$runtime.version; files=@(@{content=$runtime.source})} | ConvertTo-Json -Depth 4
    $result = Invoke-RestMethod "$api/execute" -Method Post -ContentType 'application/json' -Body $test
    if ($result.run.code -ne 0 -or ([string]$result.run.stdout).Trim() -ne '42') { throw "Execution test failed for $($runtime.language)." }
    Write-Output "$($runtime.language) $($runtime.version) ready"
}
