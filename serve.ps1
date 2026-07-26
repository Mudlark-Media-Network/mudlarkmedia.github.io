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
        # Serve the real root index.html, exactly as GitHub Pages does - it
        # meta-refreshes to /website/pages/home. Serving home.html *at* "/"
        # instead made its inline @font-face "../Style Guide/..." paths walk
        # above the root and 404, which production never does.
        if ($relPath -eq '') { $relPath = 'index.html' }

        $relPath = $relPath -replace '/', [System.IO.Path]::DirectorySeparatorChar
        $file = Join-Path $root $relPath

        if (-not (Test-Path $file -PathType Leaf)) {
            $hasExt = [System.IO.Path]::GetExtension($file) -ne ''
            if (-not $hasExt -and (Test-Path "$file.html" -PathType Leaf)) {
                $file = "$file.html"
            }
        }

        # HEAD must carry headers but no body - writing one throws
        # ProtocolViolationException and used to take the whole server down.
        $bodyAllowed = $req.HttpMethod -ne 'HEAD'

        try {
            if (Test-Path $file -PathType Leaf) {
                $ext = [System.IO.Path]::GetExtension($file).ToLower()
                $res.StatusCode  = 200
                $res.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }
                $bytes = [System.IO.File]::ReadAllBytes($file)
                $res.ContentLength64 = $bytes.Length
                if ($bodyAllowed) { $res.OutputStream.Write($bytes, 0, $bytes.Length) }
                Write-Host "  200  $($req.HttpMethod) $($req.Url.AbsolutePath)" -ForegroundColor DarkGray
            } else {
                $body = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found: $($req.Url.AbsolutePath)")
                $res.StatusCode      = 404
                $res.ContentType     = 'text/plain; charset=utf-8'
                $res.ContentLength64 = $body.Length
                if ($bodyAllowed) { $res.OutputStream.Write($body, 0, $body.Length) }
                Write-Host "  404  $($req.HttpMethod) $($req.Url.AbsolutePath)" -ForegroundColor DarkYellow
            }
        } catch {
            # One bad request must never stop the server.
            Write-Host "  ERR  $($req.HttpMethod) $($req.Url.AbsolutePath) - $($_.Exception.Message)" -ForegroundColor Red
        }

        try { $res.Close() } catch { }
    }
} finally {
    $listener.Stop()
    Write-Host ""
    Write-Host "  Server stopped." -ForegroundColor DarkGray
    Write-Host ""
}
