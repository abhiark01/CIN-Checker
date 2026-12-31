# Optional isolated development cluster. Run from backend.
param([string]$Bin = 'C:\Program Files\PostgreSQL\18\bin')
$ErrorActionPreference = 'Stop'
$data = Join-Path $env:LOCALAPPDATA 'CINChecker\pg18'
Set-Location $PSScriptRoot
function Invoke-PgTool($toolName, [string[]]$arguments) {
    & (Join-Path $Bin "$toolName.exe") @arguments
    if ($LASTEXITCODE) { throw "$toolName failed" }
}
$pw = $null
if (!(Test-Path $data)) {
    if (Test-Path .env) { throw 'Existing .env found. Use your configured server.' }
    $pw = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')
    $tempFile = [IO.Path]::GetTempFileName()
    try {
        Set-Content $tempFile $pw -Encoding ascii
        Invoke-PgTool initdb @('-D',$data,'-U','cin_local','-A','scram-sha-256',"--pwfile=$tempFile",'-E','UTF8','--locale=C')
    } finally { Remove-Item -LiteralPath $tempFile }
    Add-Content "$data\postgresql.conf" "port = 55439`nlisten_addresses = '127.0.0.1'" -Encoding ascii
    Set-Content .env "DATABASE_URL=postgresql+psycopg://cin_local:$pw@127.0.0.1:55439/cin_checker" -Encoding ascii
}
& "$Bin\pg_ctl.exe" status -D $data
if ($LASTEXITCODE -eq 3) {
    Invoke-PgTool pg_ctl @('start','-D',$data,'-l',"$data\server.log",'-w')
}
if ($pw) {
    $oldPassword = $env:PGPASSWORD
    try {
        $env:PGPASSWORD = $pw
        Invoke-PgTool createdb @('-h','127.0.0.1','-p','55439','-U','cin_local','cin_checker')
    } finally { $env:PGPASSWORD = $oldPassword }
}
