# Ассет для страницы «О курсе» (#/about):
#  - src/assets/about/hero.jpg — чистый hero-фон (зеркало + ресайз 1800 px, JPEG q80)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$proj    = 'C:\Users\filya\Documents\MultiTool\HomeChats\Chat-336\redesign'
$outDir  = Join-Path $proj 'src\assets\about'
$heroSrc = 'C:\Users\filya\Documents\MultiTool\HomeChats\Chat-371\about-hero-bg-v4.jpg'

New-Item -ItemType Directory -Force -Path $outDir | Out-Null

function Get-JpegCodec {
  [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
}

function Save-Jpeg {
  param([System.Drawing.Bitmap]$Bmp, [string]$Path, [int]$Quality = 82)
  $codec = Get-JpegCodec
  $ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [int64]$Quality)
  $Bmp.Save($Path, $codec, $ep)
  $ep.Dispose()
}

$img = [System.Drawing.Image]::FromFile($heroSrc)
Write-Host ("hero source: {0}x{1}" -f $img.Width, $img.Height)
# Флип по X: героиня уходит на правую половину кадра, слева — тёмные стеллажи под заголовок
$img.RotateFlip([System.Drawing.RotateFlipType]::RotateNoneFlipX)
$tw = 1800
$th = [int][math]::Round($img.Height * $tw / $img.Width)
$bmp = New-Object System.Drawing.Bitmap($tw, $th)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$g.DrawImage($img, 0, 0, $tw, $th)
$g.Dispose()
$dest = Join-Path $outDir 'hero.jpg'
Save-Jpeg $bmp $dest 80
$bmp.Dispose()
$img.Dispose()

Get-ChildItem $outDir | Sort-Object Name | ForEach-Object { "{0,-14} {1,8:N0} bytes" -f $_.Name, $_.Length }
