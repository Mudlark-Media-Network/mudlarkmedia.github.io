# Mudlark Media - local dev server
# Uses built-in .NET HttpListener, no install required.
# Double-click "Start Mudlark Server.bat" on the Desktop to launch.

$port    = 8080
$root    = Split-Path -Parent $MyInvocation.MyCommand.Path
$homeUrl = "http://localhost:$port/website/pages/home.html"

$mime = @{
    '.html'  = 'text/html; charset=utf-8'
    '.css'   = 'text/css; charset=utf-8'
    '.js'    = 'text/javascript; charset=utf-8'
    '.json'  = 'application/json'
    '.svg'   = 'image/svg+xml'
    '.jpg'   = 'image/jpeg'
    '.jpeg'  = 'image/jpeg'
    '.png'   = 'image/png'
    '.webp'  = 'image/webp'
    '.gif'   = 'image/gif'
    '.ico'   = 'image/x-icon'
    '.ttf'   = 'font/ttf'
    '.woff'  = 'font/woff'
    '.woff2' = 'font/woff2'
    '.txt'   = 'text/plain; charset=utf-8'
    '.xml'   = 'application/xml'
}

$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add("http://localhost:$port/")

$started = $false
try {
    $listener.Start()
    $started = $true
} catch {
    Write-Host ""
    Write-Host "  ERROR: Could not bind port $port." -ForegroundColor Red
    Write-Host "  Close the other server window first, then try again." -ForegroundColor Yellow
    Write-Host ""
    Read-Host "  Press Enter to exit"
    exit 1
}

Clear-Host
Write-Host ""
Write-Host "  ==========================================" -ForegroundColor DarkGray
Write-Host "   MUDLARK MEDIA  -  local dev server" -ForegroundColor Cyan
Write-Host "  ==========================================" -ForegroundColor DarkGray
Write-Host ""
Write-Host "   http://localhost:$port" -ForegroundColor Green
Write-Host "   Root: $root" -ForegroundColor DarkGray
Write-Host ""
Write-Host "   Press Ctrl+C to stop." -ForegroundColor DarkGray
Write-Host ""

Start-Process $homeUrl

try {
    while ($listener.IsListening) {
        $ctx = $listener.GetContext()
        $req = $ctx.Request
        $res = $ctx.Response

        $relPath = $req.Url.AbsolutePath.TrimStart('/')
        # AbsolutePath leaves %-escapes encoded (e.g. "Style%20Guide"); decode
        # so paths with spaces resolve, matching how GitHub Pages serves them.
        $relPath = [System.Uri]::UnescapeDataString($relPath)
        if ($relPath -eq '') { $relPath = 'website/pages/home.html' }

        $relPath = $relPath -replace '/', [System.IO.Path]::DirectorySeparatorChar
        $file = Join-Path $root $relPath

        if (-not (Test-Path $file -PathType Leaf)) {
            $hasExt = [System.IO.Path]::GetExtension($file) -ne ''
            if (-not $hasExt -and (Test-Path "$file.html" -PathType Leaf)) {
                $file = "$file.html"
            }
        }

        if (Test-Path $file -PathType Leaf) {
            $ext = [System.IO.Path]::GetExtension($file).ToLower()
            $res.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }
            $bytes = [System.IO.File]::ReadAllBytes($file)
            $res.ContentLength64 = $bytes.Length
            $res.OutputStream.Write($bytes, 0, $bytes.Length)
            $res.StatusCode = 200
            Write-Host "  200  $($req.Url.AbsolutePath)" -ForegroundColor DarkGray
        } else {
            $body = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found: $($req.Url.AbsolutePath)")
            $res.ContentType     = 'text/plain'
            $res.StatusCode      = 404
            $res.ContentLength64 = $body.Length
            $res.OutputStream.Write($body, 0, $body.Length)
            Write-Host "  404  $($req.Url.AbsolutePath)" -ForegroundColor DarkYellow
        }

        $res.Close()
    }
} finally {
    $listener.Stop()
    Write-Host ""
    Write-Host "  Server stopped." -ForegroundColor DarkGray
    Write-Host ""
}
