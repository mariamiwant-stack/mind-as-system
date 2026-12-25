# Ассеты для страницы урока (#/lesson/<n>):
#  - src/assets/lessons/hero-1.jpg … hero-9.jpg — hero-фоны уроков (16:9, ресайз 1500 px, JPEG q72)
#  - src/assets/lessons/side-art.jpg — вертикальная иллюстрация сайдбара (3:4, 420×560, JPEG q78)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$proj   = 'C:\Users\filya\Documents\MultiTool\HomeChats\Chat-336\redesign'
$outDir = Join-Path $proj 'src\assets\lessons'
$srcDir = 'C:\Users\filya\Documents\MultiTool\HomeChats\Chat-371'

New-Item -ItemType Directory -Force -Path $outDir | Out-Null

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
  param([string]$Src, [string]$Dest, [int]$TargetW, [int]$TargetH = 0, [int]$Quality = 74)
  $img = [System.Drawing.Image]::FromFile($Src)
  if ($TargetH -le 0) {
    $tw = [Math]::Min($TargetW, $img.Width)
    $th = [int][math]::Round($img.Height * $tw / $img.Width)
  } else {
    $tw = $TargetW
    $th = $TargetH
  }
  $bmp = New-Object System.Drawing.Bitmap($tw, $th)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  # center-crop source to the destination aspect ratio when TargetH is provided
  if ($TargetH -gt 0) {
    $srcRatio = $img.Width / $img.Height
    $dstRatio = $TargetW / $TargetH
    if ($srcRatio -gt $dstRatio) {
      $sw = [int][math]::Round($img.Height * $dstRatio)
      $sh = $img.Height
      $sx = [int][math]::Round(($img.Width - $sw) / 2)
      $sy = 0
    } else {
      $sw = $img.Width
      $sh = [int][math]::Round($img.Width / $dstRatio)
      $sx = 0
      $sy = [int][math]::Round(($img.Height - $sh) / 2)
    }
    $g.DrawImage($img, (New-Object System.Drawing.Rectangle(0, 0, $tw, $th)), (New-Object System.Drawing.Rectangle($sx, $sy, $sw, $sh)), [System.Drawing.GraphicsUnit]::Pixel)
  } else {
    $g.DrawImage($img, 0, 0, $tw, $th)
  }
  $g.Dispose()
  Save-Jpeg $bmp $Dest $Quality
  $bmp.Dispose()
  $img.Dispose()
}

for ($n = 1; $n -le 9; $n++) {
  $cand = @(
    (Join-Path $srcDir "lesson-hero-$n.jpg"),
    (Join-Path $srcDir "lesson-hero-$n.png")
  ) | Where-Object { Test-Path $_ } | Select-Object -First 1
  if (-not $cand) { Write-Host ("hero-{0}: source not found" -f $n); continue }
  $dest = Join-Path $outDir ("hero-{0}.jpg" -f $n)
  Resize-Save -Src $cand -Dest $dest -TargetW 1500 -Quality 72
}

$side = Join-Path $srcDir 'lesson-side-art.jpg'
if (Test-Path $side) {
  Resize-Save -Src $side -Dest (Join-Path $outDir 'side-art.jpg') -TargetW 420 -TargetH 560 -Quality 78
} else {
  Write-Host 'side-art: source not found'
}

Get-ChildItem $outDir | Sort-Object Name | ForEach-Object { "{0,-14} {1,9:N0} bytes" -f $_.Name, $_.Length }
$total = (Get-ChildItem $outDir | Measure-Object Length -Sum).Sum
"TOTAL: {0:N0} bytes ({1:N2} MiB)" -f $total, ($total / 1MB)
