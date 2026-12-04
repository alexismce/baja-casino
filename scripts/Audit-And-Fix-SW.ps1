@'
[CmdletBinding()]
param(
  [string]$SwPath = "C:\Users\Alexis Felix\AppData\Local\Google\Chrome\User Data\Default\Extensions\jilnmjdedhlhhnlopjijgbkoblbeihmg\2.3.0_0\background\service-worker.js",
  [switch]$RestoreLatestBackup,
  [switch]$TrimTrailingExtraBraces
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

if (-not (Test-Path -LiteralPath $SwPath)) {
  throw "Service worker not found: $SwPath"
}

if ($RestoreLatestBackup) {
  $parent = Split-Path -Path $SwPath -Parent
  $leaf = Split-Path -Path $SwPath -Leaf
  $latestBak = Get-ChildItem -Path $parent -Filter "$leaf.bak-*" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
  if (-not $latestBak) {
    throw "No backup matching '$leaf.bak-*' found in $parent"
  }
  Copy-Item -LiteralPath $latestBak.FullName -Destination $SwPath -Force
  Write-Host "Restored from backup: $($latestBak.FullName)" -ForegroundColor Cyan
}

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$text = [System.IO.File]::ReadAllText($SwPath, [System.Text.Encoding]::UTF8)
$lines = $text -split "`r?`n"

$depth = 0
$firstNegativeLine = $null

for ($i = 0; $i -lt $lines.Count; $i++) {
  $sanitized = [regex]::Replace($lines[$i], '//.*$', '')
  $sanitized = [regex]::Replace($sanitized, "'([^'\\]|\\.)*'|`"([^`"\\]|\\.)*`"", '""')
  foreach ($ch in $sanitized.ToCharArray()) {
    if ($ch -eq '{') { $depth++ }
    elseif ($ch -eq '}') {
      $depth--
      if ($depth -lt 0 -and $null -eq $firstNegativeLine) {
        $firstNegativeLine = $i + 1
      }
    }
  }
}

$negLabel = if ($null -ne $firstNegativeLine) { $firstNegativeLine } else { 'none' }
Write-Host "Lines: $($lines.Count) | Final depth: $depth | First negative line: $negLabel" -ForegroundColor Yellow

if ($TrimTrailingExtraBraces -and $depth -lt 0) {
  $extraToRemove = [Math]::Abs($depth)
  $removed = 0
  $filtered = New-Object System.Collections.Generic.List[string]

  for ($idx = $lines.Count - 1; $idx -ge 0; $idx--) {
    $line = $lines[$idx]
    if ($removed -lt $extraToRemove -and $line -match '^\s*\}\s*;?\s*$') {
      $removed++
      continue
    }
    $filtered.Insert(0, $line)
  }

  $newText = ($filtered -join "`n") + "`n"
  [System.IO.File]::WriteAllText($SwPath, $newText, $utf8NoBom)

  $newDepth = 0
  foreach ($l in ($newText -split "`n")) {
    $s = [regex]::Replace($l, '//.*$', '')
    $s = [regex]::Replace($s, "'([^'\\]|\\.)*'|`"([^`"\\]|\\.)*`"", '""')
    foreach ($ch in $s.ToCharArray()) {
      if ($ch -eq '{') { $newDepth++ }
      elseif ($ch -eq '}') { $newDepth-- }
    }
  }
  Write-Host "Removed $removed trailing '}' line(s). New final depth: $newDepth" -ForegroundColor Green
}
'@ | Set-Content -Path ".\Fix-SW-Braces.ps1" -Encoding UTF8; .\Fix-SW-Braces.ps1