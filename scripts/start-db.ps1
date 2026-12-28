# Starts the local PostgreSQL instance used by this blog (Windows PowerShell).
# Paths can be overridden with MYBLOG_PG_HOME, MYBLOG_PGDATA, MYBLOG_PGLOG and MYBLOG_PGPORT.
param([int]$Port = 0)
$ErrorActionPreference = "Stop"
if ($Port -le 0) { if ($env:MYBLOG_PGPORT) { $Port = [int]$env:MYBLOG_PGPORT } else { $Port = 5433 } }
$pgHome = if ($env:MYBLOG_PG_HOME) { $env:MYBLOG_PG_HOME } else { "D:\myblog-tools\pgsql" }
$dataDir = if ($env:MYBLOG_PGDATA) { $env:MYBLOG_PGDATA } else { "D:\myblog-pgdata" }
$logFile = if ($env:MYBLOG_PGLOG) { $env:MYBLOG_PGLOG } else { "D:\myblog-pg.log" }
$pgCtl = Join-Path $pgHome "bin\pg_ctl.exe"
if (-not (Test-Path -LiteralPath $pgCtl)) {
  Write-Error "pg_ctl.exe was not found at $pgCtl. Set MYBLOG_PG_HOME to your PostgreSQL bin parent folder."
  exit 1
}
if (-not (Test-Path -LiteralPath (Join-Path $dataDir "PG_VERSION"))) {
  Write-Error "No PostgreSQL cluster was found at $dataDir. Set MYBLOG_PGDATA or run initdb first (see README)."
  exit 1
}
& $pgCtl -D $dataDir status *> $null
if ($LASTEXITCODE -eq 0) {
  Write-Output "PostgreSQL is already running (data: $dataDir, port: $Port)."
  exit 0
}
& $pgCtl -D $dataDir -l $logFile -o "-p $Port -h 127.0.0.1" -w -t 60 start
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Write-Output "PostgreSQL started on 127.0.0.1:$Port. Log: $logFile"
