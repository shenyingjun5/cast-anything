$ErrorActionPreference = "Stop"
$utf8 = New-Object System.Text.UTF8Encoding($false)
[Console]::OutputEncoding = $utf8

function Test-CastSenderCli {
    param([string]$Path)
    if ([string]::IsNullOrWhiteSpace($Path) -or -not (Test-Path $Path -PathType Leaf)) {
        return $false
    }
    try {
        $output = (& $Path --version 2>$null | Out-String)
        return $output.Contains('"automation_schema_version"') -and
            $output.Contains('"default_mode"') -and
            $output.Contains('"app_hosted"') -and
            -not $output.Contains('"app_store_macos"')
    } catch {
        return $false
    }
}

$cacheDir = if ($env:CAST_SENDER_CLI_CACHE_DIR) {
    $env:CAST_SENDER_CLI_CACHE_DIR
} elseif ($env:XDG_CONFIG_HOME) {
    Join-Path $env:XDG_CONFIG_HOME "cast-sender-agent"
} else {
    Join-Path $env:LOCALAPPDATA "CastSenderAgent"
}
$cacheFile = Join-Path $cacheDir "cli-path"

function Resolve-Candidate {
    param([string]$Path)
    if (Test-CastSenderCli $Path) {
        New-Item -ItemType Directory -Force -Path $cacheDir | Out-Null
        [System.IO.File]::WriteAllText($cacheFile, $Path, $utf8)
        Write-Output $Path
        exit 0
    }
}

Resolve-Candidate $env:CAST_SENDER_CLI
# Installed website helpers precede cached external/development copies.
Resolve-Candidate (Join-Path $env:LOCALAPPDATA "Programs\蜡笔投屏\cast-sender-cli.exe")
Resolve-Candidate (Join-Path $env:ProgramFiles "蜡笔投屏\cast-sender-cli.exe")
if (Test-Path $cacheFile -PathType Leaf) {
    Resolve-Candidate ([System.IO.File]::ReadAllText($cacheFile, $utf8))
}
$pathCli = Get-Command "cast-sender-cli.exe" -ErrorAction SilentlyContinue
if ($pathCli) {
    Resolve-Candidate $pathCli.Source
}

$candidates = @(
    (Join-Path $env:ProgramFiles "蜡笔投屏\cast-sender-cli.exe"),
    (Join-Path $env:LOCALAPPDATA "Programs\蜡笔投屏\cast-sender-cli.exe"),
    (Join-Path $env:USERPROFILE ".cast-sender\bin\cast-sender-cli.exe")
)
foreach ($candidate in $candidates) {
    Resolve-Candidate $candidate
}

Write-Error "cast-sender-cli not found or failed health probe; install the Desktop/CLI release or set CAST_SENDER_CLI"
exit 1
