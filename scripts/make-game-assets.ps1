# Ассеты для страниц тренажёров (#/game/<id>) и настроек (#/settings):
#  - src/assets/games/hero-cards.jpg, hero-chain.jpg, hero-back.jpg, hero-grid.jpg, hero-shuffle.jpg (1500 px, q72)
#  - src/assets/settings/hero.jpg (1500 px, q72)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$proj   = 'C:\Users\filya\Documents\MultiTool\HomeChats\Chat-336\redesign'
$srcDir = 'C:\Users\filya\Documents\MultiTool\HomeChats\Chat-371'
$gamesOut = Join-Path $proj 'src\assets\games'
$setOut   = Join-Path $proj 'src\assets\settings'
New-Item -ItemType Directory -Force -Path $gamesOut, $setOut | Out-Null

function Get-JpegCodec {
  [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
}
function Save-Jpeg {
  param([System.Drawing.Bitmap]$Bmp, [string]$Path, [int]$Quality = 74)
  $codec = Get-JpegCodec
  $ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [int64]$Quality)
  $Bmp.Save($Path, $codec, $ep)
  $ep.Dispose()
}
function Resize-Save {
  param([string]$Src, [string]$Dest, [int]$TargetW, [int]$Quality = 72)
  $img = [System.Drawing.Image]::FromFile($Src)
  $tw = [Math]::Min($TargetW, $img.Width)
  $th = [int][math]::Round($img.Height * $tw / $img.Width)
  $bmp = New-Object System.Drawing.Bitmap($tw, $th)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.DrawImage($img, 0, 0, $tw, $th)
  $g.Dispose()
  Save-Jpeg $bmp $Dest $Quality
  $bmp.Dispose()
  $img.Dispose()
}

foreach ($id in 'cards', 'chain', 'back', 'grid', 'shuffle') {
  $src = @(
    (Join-Path $srcDir "game-hero-$id.jpg"),
    (Join-Path $srcDir "game-hero-$id.png")
  ) | Where-Object { Test-Path $_ } | Select-Object -First 1
  if (-not $src) { Write-Host ("hero-{0}: source not found" -f $id); continue }
  Resize-Save -Src $src -Dest (Join-Path $gamesOut "hero-$id.jpg") -TargetW 1500 -Quality 72
}

$setSrc = @(
  (Join-Path $srcDir 'settings-hero-wide.jpg'),
  (Join-Path $srcDir 'settings-hero-wide.png'),
  (Join-Path $srcDir 'settings-hero.jpg')
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if ($setSrc) { Resize-Save -Src $setSrc -Dest (Join-Path $setOut 'hero.jpg') -TargetW 1500 -Quality 72 } else { Write-Host 'settings hero: source not found' }

Get-ChildItem $gamesOut | Where-Object { $_.Name -match '^hero-(cards|chain|back|grid|shuffle)\.jpg$' } | Sort-Object Name | ForEach-Object { "{0,-16} {1,9:N0} bytes" -f $_.Name, $_.Length }
Get-ChildItem $setOut | ForEach-Object { "{0,-16} {1,9:N0} bytes" -f $_.Name, $_.Length }
