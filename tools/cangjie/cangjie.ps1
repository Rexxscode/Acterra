param(
  [Parameter(ValueFromRemainingArguments = $true)]
  [string[]]$CangjieArgs
)
$ErrorActionPreference = "Stop"
$env:PYTHONUTF8 = "1"
$env:PYTHONIOENCODING = "utf-8"

$skill = Join-Path $env:USERPROFILE ".config\opencode\skill-sources\cangjie-skill"
$cli = Join-Path $skill "scripts\cangjie.py"
if (-not (Test-Path $cli)) {
  throw "cangjie-skill tidak ditemukan di $skill. Jalankan pemasangan skill dulu."
}

& python -X utf8 $cli @CangjieArgs
exit $LASTEXITCODE
