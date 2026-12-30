# Compiles the C# port from engines.md and checks the same boundaries as kit.test.mjs. Needs PowerShell 7.
$ErrorActionPreference = 'Stop'
foreach ($path in 'skills', 'en/skills') {
    $text = Get-Content -Raw "$PSScriptRoot/../$path/game-mechanics/references/engines.md"
    $code = [regex]::Match($text, '(?s)(/// Same boundaries.*?)\s*```').Groups[1].Value
    $name = 'JumpAssist' + ($path -replace '\W', '')
    Add-Type -TypeDefinition ($code -replace 'JumpAssist', $name)
    function Edge($ms) { $j = New-Object $name 100, 100, 150; [void]$j.Step(1000, $true, $false, $false); $j.Step(1000 + $ms, $false, $true, $true).Item1 }
    function Land($ms) { $j = New-Object $name 100, 100, 150; [void]$j.Step(1000, $false, $true, $true); $j.Step(1000 + $ms, $true, $false, $true).Item1 }
    $got = @((Edge 0), (Edge 90), (Edge 100), (Edge 110), (Land 60), (Land 100), (Land 140)) -join ' '
    if ($got -ne 'True True False False True False False') { throw "$path boundaries: $got" }
    $j = New-Object $name 100, 100, 150
    $first = $j.Step(0, $true, $true, $true).Item1; $second = $j.Step(40, $false, $true, $true).Item1
    if (-not $first -or $second) { throw "$path allows a double jump" }
    # Ground still reported for three steps after takeoff, as a ground cast in Unity does.
    $j = New-Object $name 100, 100, 150
    [void]$j.Step(0, $true, $true, $true); foreach ($t in 16, 32, 48) { [void]$j.Step($t, $true, $false, $true) }
    if ($j.Step(64, $false, $true, $true).Item1) { throw "$path double jump after a lagging ground check" }
    if (-not $j.Step(72, $false, $false, $false).Item2) { throw "$path lost the short hop" }
}
'OK: C# port matches the kit'
