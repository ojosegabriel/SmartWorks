param(
  [string]$OutFile = "$(Join-Path $PSScriptRoot "..\\src\\lib\\supabase\\database.generated.types.ts")"
)

$ErrorActionPreference = "Stop"

$dotenv = Join-Path $PSScriptRoot "load-dotenv.ps1"
if (Test-Path $dotenv) {
  & $dotenv (Join-Path $PSScriptRoot "..\\.env.local")
  & $dotenv (Join-Path $PSScriptRoot "..\\.env")
}

$projectRef = $env:SUPABASE_PROJECT_REF
$accessToken = $env:SUPABASE_ACCESS_TOKEN

if (-not $projectRef) {
  throw "Faltando SUPABASE_PROJECT_REF no ambiente (adicione no .env.local)."
}

if (-not $accessToken) {
  throw "Faltando SUPABASE_ACCESS_TOKEN no ambiente (adicione no .env.local)."
}

Write-Host "Gerando tipagens Supabase -> $OutFile"

# Observação: geramos em arquivo temporário e depois copiamos para o destino
# para evitar falhas quando o arquivo alvo estiver aberto/travado.
$env:SUPABASE_ACCESS_TOKEN = $accessToken

function Write-TypesToTempFile {
  $tmp = New-TemporaryFile

  if (Get-Command supabase -ErrorAction SilentlyContinue) {
    supabase gen types typescript `
      --project-id $projectRef `
      --schema public `
      | Out-File -FilePath $tmp -Encoding utf8
  } else {
    npx supabase gen types typescript `
      --project-id $projectRef `
      --schema public `
      | Out-File -FilePath $tmp -Encoding utf8
  }

  return $tmp
}

function Copy-WithRetry {
  param(
    [Parameter(Mandatory = $true)][string]$From,
    [Parameter(Mandatory = $true)][string]$To,
    [int]$Retries = 8,
    [int]$DelayMs = 500
  )

  for ($i = 0; $i -le $Retries; $i += 1) {
    try {
      Copy-Item -Path $From -Destination $To -Force
      return
    } catch {
      if ($i -eq $Retries) { throw }
      Start-Sleep -Milliseconds $DelayMs
    }
  }
}

$tmpFile = Write-TypesToTempFile
try {
  Copy-WithRetry -From $tmpFile -To $OutFile
} finally {
  Remove-Item -Path $tmpFile -Force -ErrorAction SilentlyContinue
}

Write-Host "OK: tipagens geradas em $OutFile"

