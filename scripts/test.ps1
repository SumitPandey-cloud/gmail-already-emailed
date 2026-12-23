$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot)
node --test tests/gmail.test.mjs
if ($LASTEXITCODE -ne 0) { throw 'Tests failed' }
