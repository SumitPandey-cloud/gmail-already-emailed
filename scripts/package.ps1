$ErrorActionPreference = 'Stop'
& "$PSScriptRoot\test.ps1"
Compress-Archive -Path extension\* -DestinationPath mailintel-extension.zip -Force
Write-Host "Created $(Resolve-Path mailintel-extension.zip)"
