param(
  [int]$Width = 1408,
  [int]$Height = 768,
  [string]$Out = "captures\preview"
)
$ErrorActionPreference = "Stop"
$here = Split-Path -Parent $PSScriptRoot
$dist = Join-Path $here "dist"
$outPath = if ([System.IO.Path]::IsPathRooted($Out)) { $Out } else { Join-Path $here $Out }
$env:PYTHONUTF8 = "1"
$env:PYTHONIOENCODING = "utf-8"
$sk = Join-Path $env:USERPROFILE ".config\opencode\skill-sources\3dviz-pro-max"
$capture = Join-Path $sk "scripts\capture.py"

Push-Location $here
try {
  npm run build | Select-Object -Last 1
  $prev = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  & python -X utf8 $capture --dir $dist --width $Width --height $Height --out $outPath 2>$null | Select-Object -Last 4
  $ErrorActionPreference = $prev
  $log = Join-Path $outPath "capture-log.json"
  if (Test-Path $log) {
    $j = Get-Content $log -Raw | ConvertFrom-Json
    $v = $j.views[0]
    "captured: $($v.file) $($v.view_quality.region.width)x$($v.view_quality.region.height) mean=$($v.view_quality.luma_mean) std=$($v.view_quality.luma_std) sha256=$($v.sha256.Substring(0,16))"
    if ($j.console_errors.Count -gt 0) { "console_errors: $($j.console_errors -join ' | ')" }
    if ($j.page_errors.Count -gt 0) { "page_errors: $($j.page_errors -join ' | ')" }
  }
} finally {
  Pop-Location
}
