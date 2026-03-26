param(
  [Parameter(Mandatory = $true)]
  [string]$Path
)

if (-not (Test-Path $Path)) {
  return
}

Get-Content $Path | ForEach-Object {
  $line = $_.Trim()

  if (-not $line) { return }
  if ($line.StartsWith("#")) { return }

  $idx = $line.IndexOf("=")
  if ($idx -lt 1) { return }

  $key = $line.Substring(0, $idx).Trim()
  $val = $line.Substring($idx + 1).Trim()

  # Windows PowerShell não usa \" como escape; detectamos aspas pelo caractere literal ".
  if ($val.StartsWith('"') -and $val.EndsWith('"') -and $val.Length -ge 2) {
    $val = $val.Substring(1, $val.Length - 2)
  }

  if ($key) {
    Set-Item -Path "Env:$key" -Value $val
  }
}

