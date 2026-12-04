# Descarga y verifica la referencia femenina HuBMAP publicada en GitHub.
# Fuente: https://github.com/zer01dollars/female-body-atlas
# Licencia de geometría: Creative Commons Attribution 4.0.
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$destino = Join-Path $PSScriptRoot 'modelos\profesionales\femenino_hubmap.glb'
$urls = @(
  'https://raw.githubusercontent.com/zer01dollars/female-body-atlas/main/public/models/female-atlas.glb',
  'https://zer01dollars.github.io/female-body-atlas/models/female-atlas.glb'
)
New-Item -Force -ItemType Directory (Split-Path $destino) | Out-Null
function Comprobar-GLB([string] $ruta) {
    $f = [IO.File]::OpenRead($ruta)
    try {
      if ($f.Length -lt 1000000) { throw 'El archivo descargado es demasiado pequeno.' }
      $b = New-Object byte[] 12
      if ($f.Read($b, 0, 12) -ne 12) { throw 'Archivo incompleto.' }
      if ([Text.Encoding]::ASCII.GetString($b,0,4) -ne 'glTF') { throw 'No es un archivo GLB valido.' }
      $v = [BitConverter]::ToUInt32($b,4)
      $len = [BitConverter]::ToUInt32($b,8)
      if ($v -ne 2 -or [long]$len -ne $f.Length) { throw 'Version o longitud GLB incorrecta.' }
    } finally { $f.Close() }
}
if (Test-Path $destino) {
  try { Comprobar-GLB $destino; Write-Host 'El modelo femenino real ya esta instalado.' -ForegroundColor Green; exit 0 }
  catch { Write-Host ('Archivo previo invalido: ' + $_.Exception.Message) -ForegroundColor Yellow }
}
$correcto = $false
foreach ($url in $urls) {
  $temporal = $destino + '.descarga'
  try {
    Write-Host ('Descargando de ' + $url)
    Invoke-WebRequest -Uri $url -OutFile $temporal -UseBasicParsing -TimeoutSec 240
    Comprobar-GLB $temporal
    Move-Item $temporal $destino -Force
    Write-Host ('Modelo real instalado: ' + $destino) -ForegroundColor Green
    Write-Host 'Ya puedes usar el boton Masculino/Femenino con Live Server.'
    $correcto = $true; break
  } catch {
    Write-Host ('Fuente no disponible: ' + $_.Exception.Message) -ForegroundColor Yellow
    Remove-Item $temporal -Force -ErrorAction SilentlyContinue
  }
}
if (-not $correcto) { Write-Error 'No se pudo descargar el archivo GLB original de GitHub. Verifica tu acceso a internet.'; exit 1 }
