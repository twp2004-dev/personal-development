# Stops the PostgreSQL 18.7 Windows service used by this blog (Windows PowerShell).
# The service is installed to start automatically; override the service name with MYBLOG_PG_SERVICE.
param([string]$ServiceName = "")
$ErrorActionPreference = "Stop"
if ([string]::IsNullOrWhiteSpace($ServiceName)) {
  if ($env:MYBLOG_PG_SERVICE) { $ServiceName = $env:MYBLOG_PG_SERVICE } else { $ServiceName = "postgresql-x64-18" }
}
$svc = Get-Service -Name $ServiceName -ErrorAction SilentlyContinue
if (-not $svc) {
  [Console]::Error.WriteLine("Windows service '$ServiceName' was not found. Set MYBLOG_PG_SERVICE to your service name if you renamed it.")
  exit 1
}
if ($svc.Status -eq [System.ServiceProcess.ServiceControllerStatus]::Stopped) {
  Write-Output "PostgreSQL service '$ServiceName' is already stopped."
  exit 0
}
try {
  Stop-Service -Name $ServiceName -Force
  $deadline = (Get-Date).AddSeconds(60)
  $svc.Refresh()
  while ($svc.Status -ne [System.ServiceProcess.ServiceControllerStatus]::Stopped -and (Get-Date) -lt $deadline) {
    Start-Sleep -Milliseconds 500
    $svc.Refresh()
  }
  if ($svc.Status -ne [System.ServiceProcess.ServiceControllerStatus]::Stopped) { throw "Timed out waiting for the service to stop." }
} catch {
  [Console]::Error.WriteLine("Could not stop PostgreSQL service '$ServiceName': $($_.Exception.Message)")
  [Console]::Error.WriteLine("If access is denied, run PowerShell as Administrator, or stop the service from services.msc.")
  exit 1
}
Write-Output "PostgreSQL service '$ServiceName' stopped."
