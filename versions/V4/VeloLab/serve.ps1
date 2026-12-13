# VéloLab : petit serveur local (aucun accès extérieur). Il permet aux fonds de carte de se charger correctement.
$port = 8765
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$mime = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.json'='application/json'; '.png'='image/png'; '.svg'='image/svg+xml'; '.ico'='image/x-icon' }
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add("http://localhost:$port/")
try { $l.Start() } catch { Write-Host "Port $port deja utilise : VeloLab est peut-etre deja ouvert."; Start-Process "http://localhost:$port/index.html"; exit }
Start-Process "http://localhost:$port/index.html"
Write-Host "VeloLab.4 tourne sur http://localhost:$port/  (ferme cette fenetre pour arreter)"
while ($l.IsListening) {
  $c = $l.GetContext()
  try {
    $p = [Uri]::UnescapeDataString($c.Request.Url.LocalPath.TrimStart('/'))
    if ($p -eq '') { $p = 'index.html' }
    $f = [IO.Path]::GetFullPath((Join-Path $root $p))
    if ($f.StartsWith($root) -and (Test-Path $f -PathType Leaf)) {
      $b = [IO.File]::ReadAllBytes($f); $e = [IO.Path]::GetExtension($f).ToLower()
      if ($mime.ContainsKey($e)) { $c.Response.ContentType = $mime[$e] } else { $c.Response.ContentType = 'application/octet-stream' }
      $c.Response.ContentLength64 = $b.Length; $c.Response.OutputStream.Write($b, 0, $b.Length)
    } else { $c.Response.StatusCode = 404 }
  } catch {}
  $c.Response.Close()
}
