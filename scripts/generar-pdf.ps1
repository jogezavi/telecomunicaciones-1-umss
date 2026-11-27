# Genera las guías PDF de laboratorio a partir de las páginas /guia/<capitulo>/
# Uso (desde la carpeta del proyecto):  powershell -File scripts\generar-pdf.ps1
$ErrorActionPreference = 'Stop'
$raiz = Split-Path $PSScriptRoot -Parent
Set-Location $raiz

npm run build | Out-Null
$puerto = 4330
$servidor = Start-Process -FilePath "npx.cmd" -ArgumentList "astro preview --port $puerto" -PassThru -WindowStyle Hidden
# Esperar a que el servidor responda (máx. ~20 s)
for ($i = 0; $i -lt 30; $i++) {
  try { Invoke-WebRequest "http://localhost:$puerto/" -UseBasicParsing -TimeoutSec 2 | Out-Null; break } catch { Start-Sleep -Milliseconds 700 }
}

# Chrome en modo sin ventana imprime la página a PDF (se usa una carpeta temporal sin espacios)
$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$tmp = Join-Path ([System.IO.Path]::GetTempPath()) "guias-pdf"
New-Item -ItemType Directory -Force $tmp, "public\guias" | Out-Null
$tmp = (New-Object -ComObject Scripting.FileSystemObject).GetFolder($tmp).ShortPath  # ruta corta, sin espacios
try {
  foreach ($dir in Get-ChildItem "dist\guia" -Directory) {
    $num = $dir.Name                                  # ej.: lab01, lab01b
    $pdfTmp = Join-Path $tmp "guia-$num.pdf"
    Start-Process -FilePath $chrome -Wait -RedirectStandardError "$tmp\chrome.log" -ArgumentList @(
      "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--user-data-dir=$tmp\perfil",
      "--virtual-time-budget=5000", "--print-to-pdf=$pdfTmp", "http://localhost:$puerto/guia/$($dir.Name)/")
    Copy-Item $pdfTmp "public\guias\guia-$num.pdf" -Force
    Write-Output "PDF generado: public\guias\guia-$num.pdf"
  }
} finally {
  Stop-Process -Id $servidor.Id -Force -ErrorAction SilentlyContinue
  Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object { $_.CommandLine -match "preview --port $puerto" } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }
}
npm run build | Out-Null
Write-Output "Listo. Sitio recompilado con los PDF incluidos."
