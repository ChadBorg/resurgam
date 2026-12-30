# Legion on the PC: puts Naberius on Windows, updates him, shows the code for a device, takes him off again.
#
#     irm https://raw.githubusercontent.com/ChadBorg/resurgam/main/naberius/legion/setup.ps1 | iex
#
# Afterwards it is "Legion" in the Start menu. Everything lies in %LOCALAPPDATA%\Naberius. Only the one rule for
# the firewall needs an administrator's yes. Written for the PowerShell that every Windows has (5.1), and with
# plain letters only, because that one misreads all others.
param([string]$Do = '')

# ---------------------------------------------------------------- what is where
function Get-Places {
    $base = Join-Path $env:LOCALAPPDATA 'Naberius'
    $system = Join-Path $env:SystemRoot 'System32'
    @{
        base     = $base
        app      = Join-Path $base 'app'
        python   = Join-Path $base 'python'
        state    = Join-Path $base 'Legion'                 # links, memory and work. legion.py looks after it
        links    = [Environment]::GetFolderPath('Programs')
        shell    = Join-Path $system 'WindowsPowerShell\v1.0\powershell.exe'
        signin   = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'
        off      = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved\Run'
        name     = 'Naberius Legion'
        rule     = 'Naberius-Legion'
        port     = 47632
        mine     = 'Naberius: looks into your devices'      # stands in legion.cmd, so nobody else's is ever touched
        from     = 'ChadBorg/resurgam'
        branch   = $env:LEGION_BRANCH                       # only for trying something: the files of that branch as they are, and no new versions by themselves
        # What is given out lies in the branch "updates", signed. The public half of the key, the same as in keep.py
        signer   = ('oP4QPZgi+nsGa/4pOCREGFCON6B6RQ2qD7bkYMRciJA4jtPfGVXC7qJybNBQhWWRIR3CL3JkkziDzlENmf1d8LKUXxAP63db80Ndd1hede7FShAlzVWE9A+UiRH9NtBz' +
                   'hG2uqYjara9w9bvfn+hiJti6wVFncz2rCbUspRKlYgHUM+2qZtyfdeYpt6h19OqsTVUs/RgcqYkpTZOlCnYnzO0I83RvQlgm2H6vZU+HGnw59zgGFRVqW8wyPtYYuLAA' +
                   'xxPhe2COXgBZL/bcZJc5kZ2ubQAk/FqTLMtCl8riGWU8RVOF18P3R2FyQKkE2fTvcIEfMnxL7fLJg/bCSNGNWeXBXOppntpa0ZulZWDjnwP58Ad0YaChVVNR97Fj9Mf3' +
                   'hb5cZ6xcxYrGZZWAZxGs91dFLL7G63WLNpelhKU1DjeapNCfeEjpADyn6MZaK1Pkhzq5eIdnHOqllXpvF5acvfcVl3FxlXOLomIfQfIqpud3kbpbFFMgSTU6NEr8wm8N')
        files    = 'tools/legion.py', 'tools/legion_brain.py', 'legion/keep.py', 'legion/renew.py', 'legion/box.md', 'legion/page.html', 'legion/setup.ps1', 'data/naberius.png', 'legion/look.py', 'legion/cave.bin', 'legion/app/ui/marks.js', 'tools/legion_sight.py', 'legion/sight.html'
        # Python's own small package without an installer. A new version: change all three
        version  = '3.14.11'
        amd64    = '52b9775fe08eb7344068fb2ea161482cd78fdccbbe921603271cd60aaaec5964'
        arm64    = 'e3468b4af2bec7dd6390a271f347213b1a18658b0bf33a9d2b73554a2fba536e'
    }
}

# ---------------------------------------------------------------- talking
function Say([string]$words, [string]$color = 'Gray') { Write-Host "  $words" -ForegroundColor $color }
function Step([string]$words) { Write-Host ''; Write-Host "  $words" -ForegroundColor White }
function Done([string]$words) { Say "[ok]  $words" 'Green' }
function Oops([string]$words) { Say "[!!]  $words" 'Yellow' }
function Wait-Enter([string]$words) { $null = Read-Host "  $words" }
function Ask([string]$words) { (Read-Host "  $words (y/n)") -match '^\s*(y|j)' }

function Show-Code([string]$code) {
    $shapes = @{
        A = '.###. #...# ##### #...# #...#'; B = '####. #...# ####. #...# ####.'; C = '.#### #.... #.... #.... .####'
        D = '####. #...# #...# #...# ####.'; E = '##### #.... ####. #.... #####'; F = '##### #.... ####. #.... #....'
        G = '.#### #.... #..## #...# .####'; H = '#...# #...# ##### #...# #...#'; J = '..### ....# ....# #...# .###.'
        K = '#...# #..#. ###.. #..#. #...#'; M = '#...# ##.## #.#.# #...# #...#'; N = '#...# ##..# #.#.# #..## #...#'
        P = '####. #...# ####. #.... #....'; R = '####. #...# ####. #..#. #...#'; S = '.#### #.... .###. ....# ####.'
        T = '##### ..#.. ..#.. ..#.. ..#..'; V = '#...# #...# #...# .#.#. ..#..'; W = '#...# #...# #.#.# ##.## #...#'
        X = '#...# .#.#. ..#.. .#.#. #...#'; Y = '#...# .#.#. ..#.. ..#.. ..#..'; Z = '##### ...#. ..#.. .#... #####'
    }
    foreach ($part in $code -split '-') {
        Write-Host ''
        foreach ($row in 0..4) {
            Write-Host '      ' -NoNewline
            foreach ($letter in $part.ToCharArray()) {
                foreach ($dot in ($shapes["$letter"] -split ' ')[$row].ToCharArray()) {
                    if ($dot -eq '#') { Write-Host '  ' -NoNewline -BackgroundColor Red } else { Write-Host '  ' -NoNewline }
                }
                Write-Host '    ' -NoNewline
            }
            Write-Host ''
        }
    }
    Write-Host ''
}

# ---------------------------------------------------------------- other programs
function Get-Said([string]$program, [string[]]$words) {
    # What a program says. In 5.1 its complaints would count as errors of this script, and with nothing to read it can't wait for keys unseen
    $ErrorActionPreference = 'SilentlyContinue'
    $said = $null | & $program @words 2>$null
    ($said -join "`n").Trim()
}

function Get-Legion($at, [string[]]$words) {
    Get-Said (Join-Path $at.python 'python.exe') (@('-I', '-X', 'utf8', (Join-Path $at.app 'legion.py')) + $words)
}

function Invoke-Here([string]$program, [string]$words) {
    # In this window, with the person at the keys. Not "-Wait": that would wait for the browser, too
    (Start-Process -FilePath $program -ArgumentList $words -NoNewWindow -PassThru).WaitForExit()
}

function Get-Web([string]$from, [string]$to) {
    foreach ($try in 1..3) {
        try {
            Invoke-WebRequest -UseBasicParsing -Uri $from -OutFile $to -TimeoutSec 60
            return
        } catch {
            if ($try -eq 3) { throw "I couldn't get something from the internet ($(([Uri]$from).Host)). Is this PC online? Windows says: $($_.Exception.Message)" }
            Start-Sleep -Seconds 2
        }
    }
}

# ---------------------------------------------------------------- folders
function Remove-Folder([string]$folder) {
    if (Test-Path -LiteralPath $folder) { Invoke-Stubborn { Remove-Item -LiteralPath $folder -Recurse -Force -ErrorAction Stop } }
}

function Invoke-Stubborn([scriptblock]$do) {
    # The virus scanner likes to hold new files for a moment
    foreach ($try in 1..12) {
        try { & $do; return } catch { if ($try -eq 12) { throw }; Start-Sleep -Milliseconds 500 }
    }
}

function Switch-Folder([string]$new, [string]$now) {
    # The old one stays beside it until the new one has proven itself
    if (Test-Path -LiteralPath $now) {
        Remove-Folder "$now.old"
        Invoke-Stubborn { Move-Item -LiteralPath $now -Destination "$now.old" -ErrorAction Stop }
    }
    try { Invoke-Stubborn { Move-Item -LiteralPath $new -Destination $now -ErrorAction Stop } } catch { Undo-Switch $now; throw }
}

function Undo-Switch([string]$now) {
    # Never a moment longer without one than Windows needs for two names
    if (Test-Path -LiteralPath "$now.old") {
        Remove-Folder "$now.off"
        if (Test-Path -LiteralPath $now) { Invoke-Stubborn { Move-Item -LiteralPath $now -Destination "$now.off" -ErrorAction Stop } }
        Invoke-Stubborn { Move-Item -LiteralPath "$now.old" -Destination $now -ErrorAction Stop }
        try { Remove-Folder "$now.off" } catch { Say 'Some old files stay until the next update.' }
    }
}

function Lock-Setup($at) {
    # Only one setup at a time changes anything. When one is cut off, Windows lets go of the file, but it stays there and tells the next one
    try { [IO.File]::Create((Join-Path $at.base 'setup.lock')) } catch { throw 'Another window is changing Legion right now. Wait until that one is done.' }
}

function Unlock-Setup($lock) { $lock.Dispose(); Remove-Item -LiteralPath $lock.Name -Force -ErrorAction SilentlyContinue }

# ---------------------------------------------------------------- starting and stopping
function Get-Running($at) {
    $inside = $at.python + [IO.Path]::DirectorySeparatorChar
    @(Get-Process -Name 'python*' -ErrorAction SilentlyContinue | Where-Object { $_.Path -and $_.Path.StartsWith($inside, [StringComparison]::OrdinalIgnoreCase) })
}

function Test-Keeper($at) {
    # Whether somebody keeps him running already, or he runs, or is just starting. A window that looks into the devices is the same Python, but it starts nobody
    $ours = @(Get-Running $at | ForEach-Object { $_.Id })
    if (-not $ours) { return $false }
    try { $all = @(Get-CimInstance Win32_Process -Filter "Name LIKE 'python%'" -ErrorAction Stop) } catch { return $true }
    @($all | Where-Object { $ours -contains $_.ProcessId -and $_.CommandLine -match 'keep\.py"?\s*$|legion\.py"?\s+run\s*$' }).Count -gt 0
}

function Test-Legion($at) {
    try {
        $web = New-Object Net.WebClient
        $web.Proxy = $null
        ($web.DownloadString("http://127.0.0.1:$($at.port)/hello") | ConvertFrom-Json).head -eq 'box'
    } catch { $false }
}

function Start-Program([string]$program, [string]$words, [string]$folder) {
    # Start-Process would take a [ in the folder's name for a pattern
    $how = New-Object Diagnostics.ProcessStartInfo $program, $words
    $how.WorkingDirectory = $folder; $how.UseShellExecute = $true
    $null = [Diagnostics.Process]::Start($how)
}

function Start-Legion($at) {
    foreach ($try in 1..3) {
        if (-not (Test-Keeper $at)) { Start-Program (Join-Path $at.python 'pythonw.exe') "-I `"$(Join-Path $at.app 'keep.py')`"" $at.base }
        foreach ($n in 1..20) {
            if (Test-Legion $at) { return $true }
            Start-Sleep -Milliseconds 500
        }
    }
    $false
}

function Stop-Legion($at) {
    foreach ($n in 1..30) {
        $running = Get-Running $at
        if (-not $running) { return }
        $running | Stop-Process -Force -ErrorAction SilentlyContinue        # what he was working on stops with him
        Start-Sleep -Milliseconds 300
    }
    throw "Legion doesn't want to stop. Restart the PC and try it again."
}

function Test-Free($at, [string]$then) {
    # Is he in the middle of something? Then the person decides
    if (-not (Test-Legion $at)) { return $true }
    try { $all = (Get-Legion $at 'status', '--json' | ConvertFrom-Json).errands } catch { return $true }
    $busy = @($all | Where-Object { $_.state -eq 'working' -or $_.state -eq 'asking' }).Count
    if (-not $busy) { return $true }
    Oops "He is working on something right now. $then"
    Ask 'Do it anyway?'
}

function Get-Why($at) {
    # What keeps him from starting, if it is his settings. The same as legion.py writes into the log
    $file = Join-Path $at.state 'settings.json'
    if (Test-Path -LiteralPath $file) {
        try { $text = [IO.File]::ReadAllText($file) } catch { return "Another program holds on to his settings, so he can't start. He does by himself as soon as it lets go. If that takes long, restart the PC." }
        try { if (($text | ConvertFrom-Json).head) { return } } catch { $text = '' }
    } elseif (Test-Path -LiteralPath "$file.broken") { return "His settings are gone, so he can't start. Pick Update: that makes new ones." }
    else { return }
    "His settings are damaged, so he can't start. Pick Update: that makes new ones. What you had hidden is forgotten, so this PC stays closed to your other devices then until you open it.$(if (-not (Test-Path -LiteralPath (Join-Path $at.state 'keys.json'))) { ' They have to be linked again.' })"
}

function Show-Trouble($at) {
    if ($why = Get-Why $at) { Oops $why }
    foreach ($name in 'broke-off.txt', 'log.txt') {
        $file = Join-Path $at.state $name
        if (Test-Path -LiteralPath $file) {
            Say "The end of $file`:" 'DarkGray'
            Get-Content -LiteralPath $file -Tail 8 -Encoding UTF8 | ForEach-Object { Say "  $_" 'DarkGray' }
        }
    }
}

function Get-Step($at) {
    # How far keep.py is with a new version: in, trial, back, or nothing
    try { ([IO.File]::ReadAllText((Join-Path $at.state 'updates/now.json')) | ConvertFrom-Json).step } catch { return }
}

function Move-Legion($at, [string]$way, [string]$from) {
    # keep.py changes the files one by one, so there is always a Legion that starts, whenever the power goes. False: nothing is changed
    (Get-Said (Join-Path $at.python 'python.exe') '-I', '-X', 'utf8', (Join-Path $from 'keep.py'), $way, $at.app, $at.state) -eq 'done'
}

function Repair-Legion($at, [bool]$fromDisk) {
    # An update was cut off, by the power or because the window was closed
    $lost = -not (Test-Path -LiteralPath $at.python) -and (Test-Path -LiteralPath "$($at.python).old")
    if (-not $lost -and -not ($fromDisk -and (Test-Path -LiteralPath (Join-Path $at.base 'setup.lock')))) { return }
    try { $lock = Lock-Setup $at } catch { return }                     # it isn't cut off, another window is at it
    try {
        if ($lost) { Undo-Switch $at.python }
        if (Test-Legion $at) { return }
        Say 'The last update was cut off. I put that right.'
        $null = Start-Legion $at                                        # keep.py looks after the files before it starts him
    } finally { Unlock-Setup $lock }
}

# ---------------------------------------------------------------- the parts
function Test-Windows {
    if ($ExecutionContext.SessionState.LanguageMode -ne 'FullLanguage') { throw "Windows doesn't let this run here (Smart App Control or a rule of your company)." }
    if (-not [Environment]::Is64BitOperatingSystem -or [Environment]::OSVersion.Version.Build -lt 17763) { throw 'This Windows is too old for Claude Code. It needs Windows 10 from 2018 or newer, with 64 bit.' }
    $me = [Security.Principal.WindowsIdentity]::GetCurrent()
    $admin = ([Security.Principal.WindowsPrincipal]$me).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
    if (-not $admin) { return }
    $asks = (Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System' -ErrorAction SilentlyContinue).EnableLUA
    if ($asks -eq 0 -or $me.User.Value -like '*-500') { Oops 'On this PC every program has administrator rights. Naberius gets them too then.'; return }
    throw 'This window has administrator rights, and Naberius must not have them. Close it, open PowerShell the normal way (not "Run as administrator") and paste the line again.'
}

function Get-Python($at) {
    # Python's own package for programs that bring it along. Gives the new folder, or nothing if the right one is there
    $exe = Join-Path $at.python 'python.exe'
    $want = "$($at.version) "
    if ((Test-Path -LiteralPath $exe) -and (Get-Said $exe '-I', '-c', 'import sys; print(sys.version)').StartsWith($want)) { return }
    $kind = $(if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64' -or $env:PROCESSOR_ARCHITEW6432 -eq 'ARM64') { 'arm64' } else { 'amd64' })
    $new = "$($at.python).new"; $zip = "$new.zip"
    Remove-Folder $new
    Get-Web "https://www.python.org/ftp/python/$($at.version)/python-$($at.version)-embed-$kind.zip" $zip
    if ((Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash -ne $at[$kind]) { Remove-Item -LiteralPath $zip; throw "Python didn't arrive in one piece. Try it again." }
    Expand-Archive -LiteralPath $zip -DestinationPath $new -Force
    Remove-Item -LiteralPath $zip
    if ((Get-Said (Join-Path $new 'python.exe') '-I', '-c', 'import ctypes, hashlib, http.server, sys; print(sys.version)').StartsWith($want)) { return $new }
    throw "Python doesn't run here. Maybe your virus scanner stopped it."
}

function Get-Files($at, [string]$python) {
    # All from the same moment, so they fit together. Gives the new folder
    $new = "$($at.app).new"
    Remove-Folder $new
    $null = New-Item -ItemType Directory -Force -Path $new
    if (-not $at.branch) { Get-Signed $at $new; Test-Files $new $python; return $new }
    $moment = $at.branch
    try { $moment = (Invoke-RestMethod -UseBasicParsing -Uri "https://api.github.com/repos/$($at.from)/commits/$($at.branch)" -TimeoutSec 20).sha } catch { $moment = $at.branch }
    foreach ($file in $at.files) { Get-Web "https://raw.githubusercontent.com/$($at.from)/$moment/naberius/$file" (Join-Path $new (Split-Path $file -Leaf)) }
    Test-Files $new $python
    Set-Content -LiteralPath (Join-Path $new 'version.txt') -Value "$(Get-Date -Format 'yyyy-MM-dd') $moment" -Encoding ASCII
    $new
}

function Test-Files([string]$new, [string]$python) {
    $programs = @(Get-ChildItem -LiteralPath $new -Filter '*.py' | ForEach-Object { $_.FullName })
    $good = Get-Said $python (@('-I', '-c', 'import ast, sys; [ast.parse(open(f, encoding=''utf-8'').read()) for f in sys.argv[1:]]; print(1)') + $programs)
    if ($good -ne '1') { throw "Naberius didn't arrive in one piece. Try it again in a few minutes." }
}

function Test-Signed($at, [string]$file) {
    # Whether our own key has signed this file: its first line is the signature, all the rest is what is signed
    try {
        $all = [IO.File]::ReadAllBytes($file); $end = [Array]::IndexOf($all, [byte]10)
        $signature = [Convert]::FromBase64String([Text.Encoding]::ASCII.GetString($all, 0, $end))
        $signed = New-Object byte[] ($all.Length - $end - 1)
        [Array]::Copy($all, $end + 1, $signed, 0, $signed.Length)
        $key = New-Object Security.Cryptography.RSAParameters
        $key.Modulus = [Convert]::FromBase64String($at.signer); $key.Exponent = [byte[]](1, 0, 1)
        $rsa = New-Object Security.Cryptography.RSACryptoServiceProvider
        $rsa.ImportParameters($key)
        $rsa.VerifyData($signed, 'SHA256', $signature)
    } catch { $false }
}

function Get-Signed($at, [string]$new) {
    # The newest version that was given out. Whoever else can write to the repo can bring nothing in here
    $from = "https://raw.githubusercontent.com/$($at.from)/updates"
    $list = Join-Path $new 'latest'
    Get-Web "$from/latest" $list
    if (-not (Test-Signed $at $list)) { throw "What came isn't signed by us, so nothing was changed. Try it again later." }
    $all = [IO.File]::ReadAllText($list).Split([char[]]"`n", 2)[1] | ConvertFrom-Json
    if ($all.what -ne 'legion-updates' -or $all.number -lt (Get-Number $at)) { throw 'What came is older than what is here, so nothing was changed. Try it again later.' }
    foreach ($file in $all.files.PSObject.Properties) {
        if ($file.Name -notmatch '\Apc/[A-Za-z0-9][A-Za-z0-9_-]*(\.[A-Za-z0-9]+)+\z') { continue }
        $to = Join-Path $new $file.Name.Substring(3)
        Get-Web "$from/$($all.number)/$($file.Name)" $to
        if ((Get-FileHash -LiteralPath $to -Algorithm SHA256).Hash -ne $file.Value.sha256) { throw "Naberius didn't arrive in one piece. Try it again in a few minutes." }
    }
    Remove-Item -LiteralPath $list
}

function Get-Version($at) {
    try { [IO.File]::ReadAllText((Join-Path $at.app 'version.json')) | ConvertFrom-Json } catch { return }
}

function Get-Number($at) {
    $version = Get-Version $at
    if ($version) { [int]$version.number } else { 0 }
}

function Test-Itself($at) {
    # Whether new versions go in by themselves
    try { ([IO.File]::ReadAllText((Join-Path $at.state 'settings.json')) | ConvertFrom-Json).update -ne $false } catch { $true }
}

function New-Picture($at) {
    # An .ico may simply hold a .png: 22 bytes before it, and it is one
    $png = [IO.File]::ReadAllBytes((Join-Path $at.app 'naberius.png'))
    $head = [byte[]](0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 32, 0) + [BitConverter]::GetBytes([int]$png.Length) + [BitConverter]::GetBytes([int]22)
    [IO.File]::WriteAllBytes((Join-Path $at.app 'legion.ico'), [byte[]]($head + $png))
}

function Add-StartMenu($at) {
    # The path is worked out when it is opened, so odd letters in the user's name do no harm
    $words = '-NoProfile -ExecutionPolicy Bypass -Command "& (Join-Path $env:LOCALAPPDATA ''Naberius\app\setup.ps1'')"'
    $link = Join-Path $at.links 'Legion.lnk'
    try {
        $new = (New-Object -ComObject WScript.Shell).CreateShortcut($link)
        $new.TargetPath = $at.shell; $new.Arguments = $words; $new.WorkingDirectory = '%USERPROFILE%'
        $new.IconLocation = '%LOCALAPPDATA%\Naberius\app\legion.ico,0'; $new.Description = 'Naberius on this PC'
        $new.Save()
    } catch { Set-Content -LiteralPath (Join-Path $at.links 'Legion.cmd') -Value "@`"$($at.shell)`" $words" -Encoding ASCII }
}

function Get-CommandPlaces {
    # Folders that every terminal on this PC searches already, and that belong to this person: nobody has to change a setting or be asked.
    # The first one is there on every Windows 10 and 11, for the apps of the store
    $own = $env:USERPROFILE.TrimEnd('\', '/')
    $searched = @("$env:PATH" -split [IO.Path]::PathSeparator | ForEach-Object { $_.Trim().Trim('"').TrimEnd('\', '/') } | Where-Object { $_ })
    foreach ($place in (Join-Path $env:LOCALAPPDATA 'Microsoft\WindowsApps'), (Join-Path $own '.local\bin'), (Join-Path $own 'bin')) {
        if ($searched -contains $place -and (Test-Path -LiteralPath $place -PathType Container)) { $place }
    }
}

function Test-Mine($at, [string]$file) {
    if (-not $file -or -not (Test-Path -LiteralPath $file -PathType Leaf)) { return $false }
    try { @(Get-Content -LiteralPath $file -TotalCount 5 -ErrorAction Stop) -match [regex]::Escape($at.mine) -as [bool] } catch { $false }
}

function Find-Legion {
    # What a terminal would start for "legion", or nothing
    $found = @(Get-Command 'legion' -CommandType Application -ErrorAction SilentlyContinue)
    if ($found.Count) { $found[0].Source }
}

function Add-Command($at) {
    # "legion" in every terminal. Gives the file, or says why not. The paths are worked out when it runs, so odd letters in the user's name do no harm
    $there = Find-Legion
    if ($there -and -not (Test-Mine $at $there)) {
        Oops "Another program on this PC is called legion already: $there"
        Say 'So typing "legion" opens that one. Number 8 in this menu looks into your devices all the same.'
        return
    }
    $lines = '@echo off', "rem $($at.mine). Belongs to Legion in the Start menu, `"Remove`" there takes it away", '"%LOCALAPPDATA%\Naberius\python\python.exe" -I -X utf8 "%LOCALAPPDATA%\Naberius\app\look.py" %*'
    foreach ($place in Get-CommandPlaces) {
        $file = Join-Path $place 'legion.cmd'
        if ((Test-Path -LiteralPath $file) -and -not (Test-Mine $at $file)) { continue }
        try { [IO.File]::WriteAllLines($file, [string[]]$lines, [Text.Encoding]::ASCII) } catch { continue }
        if ((Find-Legion) -eq $file) { return $file }
        Remove-Item -LiteralPath $file -Force -ErrorAction SilentlyContinue
    }
    Oops 'I found no place for the command "legion". Number 8 in this menu looks into your devices all the same.'
}

function Remove-Command($at) {
    # Only our own, wherever it was put
    foreach ($place in @(Get-CommandPlaces) + @("$env:PATH" -split [IO.Path]::PathSeparator | Where-Object { $_.Trim() })) {
        try { $file = Join-Path $place.Trim().Trim('"') 'legion.cmd' -ErrorAction Stop } catch { continue }
        if (Test-Mine $at $file) { Remove-Item -LiteralPath $file -Force -ErrorAction SilentlyContinue }
    }
}

function Open-Look($at) {
    # In this window, until the person leaves it
    $how = New-Object Diagnostics.ProcessStartInfo (Join-Path $at.python 'python.exe'), "-I -X utf8 `"$(Join-Path $at.app 'look.py')`""
    $how.UseShellExecute = $false; $how.WorkingDirectory = $env:USERPROFILE
    [Diagnostics.Process]::Start($how).WaitForExit()
}

function Add-SignIn($at) {
    if (-not (Test-Path $at.signin)) { $null = New-Item -Path $at.signin -Force }
    Set-ItemProperty -Path $at.signin -Name $at.name -Value "`"$(Join-Path $at.python 'pythonw.exe')`" -I `"$(Join-Path $at.app 'keep.py')`""
}

function Test-SignIn($at) {
    if (-not (Get-ItemProperty -Path $at.signin -Name $at.name -ErrorAction SilentlyContinue)) { return $false }
    $switch = Get-ItemProperty -Path $at.off -Name $at.name -ErrorAction SilentlyContinue        # what the Task Manager remembers. Odd: switched off
    -not ($switch -and ($switch.($at.name)[0] -band 1))
}

function Find-Claude {
    $places = @((Join-Path $env:USERPROFILE '.local\bin')) + ($env:PATH -split [IO.Path]::PathSeparator) + @((Join-Path $env:LOCALAPPDATA 'Microsoft\WinGet\Links'))
    foreach ($place in $places) {
        if ($place -and (Test-Path -LiteralPath ($exe = [IO.Path]::Combine($place, 'claude.exe')) -PathType Leaf)) { return $exe }
    }
}

function Install-Claude($at) {
    # The way its maker says, in a PowerShell of its own, since that script ends the one it runs in
    Invoke-Here $at.shell '-NoProfile -ExecutionPolicy Bypass -Command "$PSDefaultParameterValues = @{ ''Invoke-WebRequest:UseBasicParsing'' = $true }; irm https://claude.ai/install.ps1 | iex"'
}

function Test-Claude($at) { (Get-Said (Join-Path $at.python 'python.exe') '-I', '-X', 'utf8', (Join-Path $at.app 'legion_brain.py'), 'check') -like '*signed in.' }

function Enter-Claude($at) {
    # He works on the person's own plan, so they sign in themselves, in the browser
    if (-not (Find-Claude)) { Install-Claude $at }
    $claude = Find-Claude
    if (-not $claude) { Oops "Claude Code couldn't be installed. Try 'Sign in to Claude' in the menu again later, or get it from claude.com/claude-code."; return $false }
    if (Test-Claude $at) { Done 'Claude Code is here and signed in.'; return $true }
    Say 'Your browser opens now. Sign in to Claude there, then come back to this window.'
    # Meanwhile no Claude gets a picture of this screen: there may be a code on it
    $hush = Join-Path $at.state 'hush'
    if (Test-Path -LiteralPath $at.state) { Set-Content -LiteralPath $hush '' }
    try { Invoke-Here $claude 'auth login' } finally { Remove-Item -LiteralPath $hush -Force -ErrorAction SilentlyContinue }
    if (Test-Claude $at) { Done "You're signed in to Claude."; return $true }
    Oops "Claude isn't signed in yet. Until then he can't do any work. It's 'Sign in to Claude' in the menu."
    $false
}

function Get-Tailscale {
    # Its address, 'off' or 'missing'
    $exe = Join-Path $env:ProgramFiles 'Tailscale\tailscale.exe'
    if (-not (Test-Path -LiteralPath $exe)) { return 'missing' }
    $said = @((Get-Said $exe 'ip', '-4') -split "`n")[0]
    if ($said -match '^100\.\d+\.\d+\.\d+$') { $said } else { 'off' }
}

function Show-Tailscale {
    switch ($there = Get-Tailscale) {
        'missing' { Oops "Tailscale isn't on this PC. Your devices need it to get here, also from away. Get it from tailscale.com/download and sign in with the same account as on your Go. Legion waits for it." }
        'off' { Oops 'Tailscale is off. Open it from the Start menu and sign in, with the same account as on your Go. Legion waits for it.' }
        default { Done "Tailscale is on. The address of this PC is $there" }
    }
}

function Get-Card {
    # The number of the network card with the way out. With it your devices can wake this PC. A cable is better at that
    try {
        $cards = @(Get-NetIPConfiguration -ErrorAction Stop | Where-Object { $_.IPv4DefaultGateway -and $_.NetAdapter.HardwareInterface } | ForEach-Object { $_.NetAdapter } | Sort-Object { $_.PhysicalMediaType -ne '802.3' })
        if ($cards.Count -and $cards[0].MacAddress -match '^([0-9A-F]{2}-){5}[0-9A-F]{2}$') { $cards[0].MacAddress }
    } catch { return }
}

function Test-Rule($at) {
    try { @(Get-NetFirewallRule -Name $at.rule -ErrorAction Stop | Where-Object { "$($_.Enabled)" -eq 'True' -and "$($_.Action)" -eq 'Allow' }).Count -gt 0 } catch { $false }
}

function Get-RuleWords($at) {
    # For the one step with administrator rights, in plain sight. A "no" that Windows may have kept for this program goes first, or it would win.
    # No double quotes in here: it goes through a command line. The path is handed over encoded, so odd letters in the user's name do no harm
    $exe = [Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes((Join-Path $at.python 'pythonw.exe')))
    "try { `$exe = [Text.Encoding]::Unicode.GetString([Convert]::FromBase64String('$exe')); Get-NetFirewallApplicationFilter -Program `$exe -ErrorAction SilentlyContinue | Get-NetFirewallRule | Remove-NetFirewallRule; " +
    "New-NetFirewallRule -Name '$($at.rule)' -DisplayName 'Naberius: only your own devices in Tailscale' -Direction Inbound -Action Allow -Program `$exe -Protocol TCP -LocalPort $($at.port) -RemoteAddress '100.64.0.0/10' -Profile Any -ErrorAction Stop } catch { exit 1 }"
}

function Invoke-Admin($at, [string]$words) {
    # Windows asks the person. False if they say no
    try { (Start-Process -FilePath $at.shell -ArgumentList "-NoProfile -Command `"$words`"" -Verb RunAs -WindowStyle Minimized -Wait -PassThru).ExitCode -eq 0 } catch { $false }
}

function Add-Rule($at) {
    if (Test-Rule $at) { Done 'The firewall lets your devices in.'; return }
    Say 'Windows asks now if "Windows PowerShell" may change something. It is one rule for the firewall:'
    Say "only Naberius, only the number $($at.port), and only your own devices in Tailscale. Nobody else gets in."
    Wait-Enter 'Press Enter, then say Yes in the window that comes'
    $null = Invoke-Admin $at (Get-RuleWords $at)
    if (Test-Rule $at) { Done 'The firewall lets your devices in.' }
    else { Oops "The rule isn't there. It often works without it. If the Go can't find this PC, open Legion in the Start menu and pick 'Is everything all right?'." }
}

# ---------------------------------------------------------------- what the person picks
function Install-Legion($at, [bool]$first) {
    if ($first) {
        Say 'This makes your PC the mother box: Naberius works here for your Go, your Thor and your phone.'
        Step 'What happens now'
        Say '- Naberius gets a folder of his own, with a small Python that only he uses.'
        Say "- Claude Code is installed if it isn't here yet, the way its maker says. You sign in once."
        Say '- Windows asks you once if your own devices may get through the firewall.'
        Say '- From then on he starts by himself when you sign in to Windows.'
        Say 'You can take all of it away again: "Legion" in the Start menu, then "Remove".'
        Write-Host ''
        Wait-Enter 'Press Enter to begin, or close this window'
    } elseif (-not (Test-Free $at 'If you update now, he starts that work again afterwards.')) { return }

    Step 'Getting Naberius'
    $null = New-Item -ItemType Directory -Force -Path $at.base
    $ran = (Test-Legion $at) -or @(Get-Running $at | Where-Object { $_.Name -eq 'pythonw' }).Count
    $lock = Lock-Setup $at
    try { Install-Files $at $first } finally {
        try { if ($ran -and -not (Test-Legion $at)) { $null = Start-Legion $at } } finally { Unlock-Setup $lock }
    }

    Step 'Looking into your devices'
    if (Add-Command $at) { Done 'Type legion in any terminal, and you look into the Go, the Thor and this PC. It is also number 8 in this menu.' }

    Step 'Tailscale, the private line between your devices'
    Show-Tailscale

    Step 'Claude'
    if (-not (Find-Claude)) { Say 'Getting Claude Code from claude.ai. This takes a few minutes.' }
    $null = Enter-Claude $at
    if (-not $first -and ($claude = Find-Claude)) {
        Say 'Looking for a newer Claude Code.'
        $said = @((Get-Said $claude 'update') -split "`n")[-1]
        if ($said) { Say $said }
    }

    if ($first) { Show-Pair $at }
}

function Install-Files($at, [bool]$first) {
    # The part that changes Legion himself. Whatever goes wrong in here, the version before is back and runs
    $python = Get-Python $at
    $app = Get-Files $at (Join-Path $(if ($python) { $python } else { $at.python }) 'python.exe')
    Stop-Legion $at
    if ($python) { Switch-Folder $python $at.python }
    if (-not (Move-Legion $at 'in' $app)) { if ($python) { Undo-Switch $at.python }; throw "The new version couldn't be put in, so the old one stays. Maybe something holds on to a file. Try it again later." }
    try { New-Picture $at } catch { Say 'Without his picture, though.' }
    $card = Get-Card
    $words = @('setup', 'box') + $(if ($card) { @('--mac', $card) } else { @() })
    if ((Get-Legion $at $words) -notlike '*mother box now*') { Show-Trouble $at; $null = Undo-Legion $at $python; throw "Naberius is here, but he doesn't start." }
    Add-StartMenu $at
    Done 'He is here. You find him as "Legion" in the Start menu.'

    Step 'The firewall'
    if ($first -or (Test-Rule $at)) { Add-Rule $at } else { Oops "It has no rule for him. If a device can't find this PC, pick 'Is everything all right?', that makes one." }

    Step 'Starting him'
    Add-SignIn $at
    $runs = Start-Legion $at
    if ($runs -and -not $first -and (Get-Step $at) -ne 'trial') {        # keep.py was quicker
        Show-Trouble $at
        if ($python) { Stop-Legion $at; Undo-Switch $at.python; $null = Start-Legion $at }
        throw "The new version doesn't run, so the old one is back. Nothing is lost."
    }
    if (-not $runs) {
        Show-Trouble $at
        if (Undo-Legion $at $python) { throw "The new version doesn't start, so I put the old one back. Nothing is lost." }
        throw "He doesn't start. Restart the PC and look again: ""Legion"" in the Start menu."
    }
    foreach ($folder in $at.app, $at.python) { try { Remove-Folder "$folder.old" } catch { Say 'Some old files stay until the next update.' } }
    Done 'He is running, and he starts by himself when you sign in to Windows.'
}

function Undo-Legion($at, $python) {
    # Back to the version before, if there was one. True if that one runs
    Stop-Legion $at
    $before = Get-Step $at
    if ($before -and -not (Move-Legion $at 'out' $at.app)) { Say 'Something holds on to a file. He goes on with it when he starts.' }
    if ($python) { Undo-Switch $at.python }
    if ($before) { Start-Legion $at } else { $false }
}

function Show-Pair($at) {
    Step 'Link a device'
    if (-not (Test-Legion $at) -and -not (Start-Legion $at)) { Oops 'Legion is not running.'; Show-Trouble $at; return }
    $said = Get-Legion $at 'pair'
    if ($said -notmatch 'The code is ([A-Z]{4}-[A-Z]{4})') { Oops $(if ($said) { $said } else { "That didn't work." }); return }
    Show-Code $Matches[1]
    foreach ($line in $said -split "`n") { Say $line 'White' }
    Say 'One code for one device. For the next one, make a new code.'
    Say 'Your phone needs no code: tell Naberius on the Go "open Legion on my phone".'
}

function Show-State($at) {
    Step 'Is everything all right?'
    if (Test-Legion $at) { Done 'He is running.' }
    elseif (Start-Legion $at) { Done 'He was not running. He is now.' }
    else { Oops 'He is not running, and he does not start.'; Show-Trouble $at }
    if (Test-SignIn $at) { Done 'He starts when you sign in to Windows.' }
    else { Oops 'He does not start by himself. Look in the Task Manager under "Startup apps" for "Python" and switch it on, or pick Update.' }
    Show-Tailscale
    if (Test-Rule $at) { Done 'The firewall lets your devices in.' }
    else { Oops 'The firewall has no rule for him.'; if (Ask 'Shall I make it now?') { Add-Rule $at } }
    if (Test-Claude $at) { Done 'Claude Code is here and signed in.' } else { Oops "Claude isn't ready. Pick 'Sign in to Claude'." }
    if (Test-Mine $at (Find-Legion)) { Done 'Typing legion in a terminal looks into your devices.' } elseif (Add-Command $at) { Done 'Typing legion in a terminal looks into your devices. That was missing, it is there now.' }
    $names = @{ go = 'Go'; thor = 'Thor'; phone = 'phone'; app = 'Legion app on the Thor' }
    try { $state = Get-Legion $at 'status', '--json' | ConvertFrom-Json } catch { $state = $null }
    if ($state.lands) { Done "What your devices send here lands in $($state.lands).$(if ($state.cloud) { ' Not in Documents, because OneDrive would take it along.' })" }
    $heads = @($state.heads | Where-Object { $_.head -and $_.head -ne 'box' })
    if (-not $heads) { Oops "No device is linked yet. Pick 'Link a device'." }
    foreach ($head in $heads | Where-Object { $names[$_.head] }) { Done "Your $($names[$head.head]) is linked, and $(if ($head.on) { 'on' } else { 'off or asleep' }) right now." }
    $version = Join-Path $at.app 'version.txt'; $given = Get-Version $at
    if ($given) { Say "This is version $([math]::Floor($given.number / 100) + 1).$([math]::Floor($given.number / 10) % 10).$($given.number % 10), from $($given.date). New ones $(if (Test-Itself $at) { 'go in by themselves' } else { 'stay out until you pick Update' })." }
    elseif (Test-Path -LiteralPath $version) { Say "This version is from $((Get-Content -LiteralPath $version -TotalCount 1).Substring(0, 10))." }
}

function Update-Legion($at) {
    # The newest version of this file knows best how
    Step 'Update'
    if ($at.branch) {
        $new = Join-Path $env:TEMP 'naberius-setup.ps1'
        Get-Web "https://raw.githubusercontent.com/$($at.from)/$($at.branch)/naberius/legion/setup.ps1" $new
        $text = Get-Content -LiteralPath $new -Raw
        Remove-Item -LiteralPath $new
    } else {
        $lock = Lock-Setup $at
        try {
            $new = Get-Files $at (Join-Path $at.python 'python.exe')
            $text = Get-Content -LiteralPath (Join-Path $new 'setup.ps1') -Raw
            Remove-Folder $new
        } finally { Unlock-Setup $lock }
    }
    & ([scriptblock]::Create($text)) update
}

function Remove-Link($at) {
    Step 'Unlink a device'
    $which = @{ '1' = 'go'; '2' = 'thor'; '3' = 'phone'; '4' = 'app' }["$(Read-Host '  1 the Go, 2 the Thor and its Legion app, 3 the phone, 4 only the Legion app on the Thor, Enter none')".Trim()]
    if ($which) { Say (Get-Legion $at 'unpair', $which) 'White' }
}

function Test-Seeing($at) { (Get-Legion $at 'sight', 'claude', '?') -like 'Claude may see*' }

function Switch-Seeing($at) {
    # On: legion.py says what it means and asks, with the person at the keys
    Step "Claude and your screens"
    if (Test-Seeing $at) { Say (Get-Legion $at 'sight', 'claude', 'off') 'White' }
    else { Invoke-Here (Join-Path $at.python 'python.exe') "-I -X utf8 `"$(Join-Path $at.app 'legion.py')`" sight claude on" }
}

function Remove-Legion($at) {
    Step 'Remove Legion from this PC'
    if (-not (Ask 'Really? Your devices can no longer give this PC work then.')) { return $false }
    $all = Ask 'Also forget the links and what he remembers? "n" keeps that for later.'
    $lock = Lock-Setup $at
    try { Remove-Files $at $all } finally { Unlock-Setup $lock }
    if (-not (Get-ChildItem -LiteralPath $at.base -Force)) { Remove-Folder $at.base }
    Done 'He is gone from this PC.'
    Say 'What he made for you is still in the folder Legion, in your Downloads or your Documents. Claude Code and Tailscale are still here too.'
    $true
}

function Remove-Files($at, [bool]$all) {
    Stop-Legion $at
    Remove-ItemProperty -Path $at.signin -Name $at.name -ErrorAction SilentlyContinue
    Remove-Command $at
    foreach ($name in 'Legion.lnk', 'Legion.cmd') { Remove-Item -LiteralPath (Join-Path $at.links $name) -Force -ErrorAction SilentlyContinue }
    if (Test-Rule $at) {
        Wait-Enter 'Windows asks once more, to take the rule out of the firewall. Press Enter, then say Yes'
        if (-not (Invoke-Admin $at "Remove-NetFirewallRule -Name '$($at.rule)'")) { Oops 'The rule stays in the firewall. Without Naberius it opens nothing.' }
    }
    foreach ($folder in $at.app, $at.python) { foreach ($end in '', '.old', '.new', '.off') { Remove-Folder "$folder$end" } }
    if ($all) { Remove-Folder $at.state }
}

function Show-Damaged($at) {
    # His settings were damaged: what the person has to know then, before anything else. He says it himself
    $file = Join-Path $at.state 'settings.json'
    if (-not (Test-Path -LiteralPath $file) -and -not (Test-Path -LiteralPath "$file.broken") -and -not (Test-Path -LiteralPath (Join-Path $at.state 'keys.json'))) { return }
    try { $now = [IO.File]::ReadAllText($file) | ConvertFrom-Json } catch { $now = $null }
    if ($now -and -not $now.damaged) { return }
    $said = Get-Legion $at 'look', 'hidden'
    if ($said -like "Legion's settings*") { Write-Host ''; Oops ($said -replace "`n", "`n        ") }
    elseif ($why = Get-Why $at) { Write-Host ''; Oops $why }
}

function Show-Menu($at) {
    Show-Damaged $at
    if (-not (Test-Claude $at)) { Write-Host ''; Oops "Claude isn't ready, so he can't do any work. Pick 4." }
    while ($true) {
        $on = Test-Legion $at
        Write-Host ''
        if ($on) { Say 'Naberius is running on this PC.' 'Green' } else { Say 'Naberius is not running.' 'Yellow' }
        Write-Host ''
        Say '1  Link a device (shows the code)' 'White'
        Say '2  Is everything all right?' 'White'
        Say '3  Update' 'White'
        Say '4  Sign in to Claude' 'White'
        Say $(if ($on) { '5  Stop him until the next sign-in' } else { '5  Start him' }) 'White'
        Say '6  Unlink a device' 'White'
        Say '7  Remove Legion from this PC' 'White'
        Say '8  Look into your devices (or type legion in any terminal)' 'White'
        Say $(if (Test-Itself $at) { '9  Keep new versions out (now they go in by themselves)' } else { '9  Let new versions in by themselves' }) 'White'
        if ($on) { Say "10 Claude and your screens (now: $(if (Test-Seeing $at) { 'it may see them' } else { 'it sees nothing' }))" 'White' }
        Write-Host ''
        $pick = "$(Read-Host '  A number, or Enter to close')".Trim()
        if (-not $pick) { return }
        try {
            switch ($pick) {
                '1' { Show-Pair $at }
                '2' { Show-State $at }
                '3' { Update-Legion $at; return }
                '4' { Step 'Claude'; $null = Enter-Claude $at }
                '5' {
                    if ($on) { if (Test-Free $at 'If you stop him, he starts that work again next time.') { Stop-Legion $at } }
                    elseif (-not (Start-Legion $at)) { Oops 'He does not start.'; Show-Trouble $at }
                }
                '6' { Remove-Link $at }
                '7' { if (Remove-Legion $at) { Wait-Enter 'Press Enter to close'; return } }
                '8' { Open-Look $at }
                '9' { Say (Get-Legion $at 'update', $(if (Test-Itself $at) { 'off' } else { 'on' })) 'White' }
                '10' { if ($on) { Switch-Seeing $at } }
            }
        } catch { Show-Problem $_ }
    }
}

function Show-Problem($problem) { Write-Host ''; Oops "$($problem.Exception.Message)" }

function Start-Setup([string]$do, [bool]$fromDisk) {
    $ErrorActionPreference = 'Stop'
    $ProgressPreference = 'SilentlyContinue'                    # its bar makes downloads many times slower in 5.1
    $at = Get-Places
    $before = $null
    try {
        [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
        try { $before = [Console]::OutputEncoding; [Console]::OutputEncoding = New-Object Text.UTF8Encoding $false } catch { $before = $null }
        Write-Host ''; Write-Host '  L E G I O N' -ForegroundColor Red; Write-Host ''
        Test-Windows
        Repair-Legion $at $fromDisk
        $here = Test-Path -LiteralPath (Join-Path $at.app 'legion.py')
        if ($do -eq 'update' -or -not $here -or -not $fromDisk) { Install-Legion $at (-not $here) }
        Show-Menu $at
    } catch {
        Show-Problem $_
        Say 'You can simply start it again, that does no harm.'
        Wait-Enter 'Press Enter to close'
    } finally { if ($before) { [Console]::OutputEncoding = $before } }
}

if ($Do -ne 'parts') { Start-Setup $Do ([bool]$PSCommandPath) }              # "parts": for the tests
