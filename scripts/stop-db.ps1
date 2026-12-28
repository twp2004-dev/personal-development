# Stops the local PostgreSQL instance used by this blog (Windows PowerShell).
param([string]$Mode = "fast")
$ErrorActionPreference = "Stop"
$pgHome = if ($env:MYBLOG_PG_HOME) { $env:MYBLOG_PG_HOME } else { "D:\myblog-tools\pgsql" }
$dataDir = if ($env:MYBLOG_PGDATA) { $env:MYBLOG_PGDATA } else { "D:\myblog-pgdata" }
$pgCtl = Join-Path $pgHome "bin\pg_ctl.exe"
if (-not (Test-Path -LiteralPath $pgCtl)) {
  Write-Error "pg_ctl.exe was not found at $pgCtl. Set MYBLOG_PG_HOME first."
  exit 1
}
if (-not (Test-Path -LiteralPath (Join-Path $dataDir "PG_VERSION"))) {
  Write-Error "No PostgreSQL cluster was found at $dataDir. Set MYBLOG_PGDATA first."
  exit 1
}
& $pgCtl -D $dataDir status *> $null
if ($LASTEXITCODE -ne 0) {
  Write-Output "PostgreSQL is not running."
  exit 0
}
& $pgCtl -D $dataDir -m $Mode -w -t 60 stop
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Write-Output "PostgreSQL stopped."
