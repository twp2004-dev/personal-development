# Starts the PostgreSQL 18.7 Windows service used by this blog (Windows PowerShell).
# The service is installed to start automatically; override the service name with MYBLOG_PG_SERVICE.
param([string]$ServiceName = "")
$ErrorActionPreference = "Stop"
if ([string]::IsNullOrWhiteSpace($ServiceName)) {
  if ($env:MYBLOG_PG_SERVICE) { $ServiceName = $env:MYBLOG_PG_SERVICE } else { $ServiceName = "postgresql-x64-18" }
}
$svc = Get-Service -Name $ServiceName -ErrorAction SilentlyContinue
if (-not $svc) {
  [Console]::Error.WriteLine("Windows service '$ServiceName' was not found. Make sure PostgreSQL 18.7 is installed, or set MYBLOG_PG_SERVICE to your service name.")
  exit 1
}
if ($svc.Status -eq [System.ServiceProcess.ServiceControllerStatus]::Running) {
  Write-Output "PostgreSQL service '$ServiceName' is already running (127.0.0.1:5432)."
  exit 0
}
try {
  Start-Service -Name $ServiceName
  $deadline = (Get-Date).AddSeconds(60)
  $svc.Refresh()
  while ($svc.Status -ne [System.ServiceProcess.ServiceControllerStatus]::Running -and (Get-Date) -lt $deadline) {
    Start-Sleep -Milliseconds 500
    $svc.Refresh()
  }
  if ($svc.Status -ne [System.ServiceProcess.ServiceControllerStatus]::Running) { throw "Timed out waiting for the service to start." }
} catch {
  [Console]::Error.WriteLine("Could not start PostgreSQL service '$ServiceName': $($_.Exception.Message)")
  [Console]::Error.WriteLine("If access is denied, run PowerShell as Administrator, or start the service from services.msc.")
  exit 1
}
Write-Output "PostgreSQL service '$ServiceName' started (127.0.0.1:5432)."
