# Нарезка ассетов для страницы «Тренажёры» (#/games):
#  - src/assets/games/hero.jpg   — чистый hero-фон (из сгенерированного key visual)
#  - src/assets/games/gate-1..5.jpg — миниатюры карточек-«врат» (кропы из референса, 2x)
#  - Chat-371/games-assets-sheet.jpg — контакт-лист для визуальной проверки
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$proj     = 'C:\Users\filya\Documents\MultiTool\HomeChats\Chat-336\redesign'
$outDir   = Join-Path $proj 'src\assets\games'
$heroSrc  = 'C:\Users\filya\Documents\MultiTool\HomeChats\Chat-371\games-hero-girl.jpg'
$refSrc   = 'C:\Users\filya\.local\share\gigatool\uploads\attachments\a42b9751989fa90900c1d92b08b690e491546b80608365b3e6e9fe5d6494f8f5.jpg'
$sheetOut = 'C:\Users\filya\Documents\MultiTool\HomeChats\Chat-371\games-assets-sheet.jpg'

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

function New-Graphics {
  param([System.Drawing.Bitmap]$Bmp)
  $g = [System.Drawing.Graphics]::FromImage($Bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  return $g
}

# ---------- hero ----------
$himg = [System.Drawing.Image]::FromFile($heroSrc)
Write-Host ("hero source: {0}x{1}" -f $himg.Width, $himg.Height)
$tw = 1800
$th = [int][math]::Round($himg.Height * $tw / $himg.Width)
$hb = New-Object System.Drawing.Bitmap($tw, $th)
$hg = New-Graphics $hb
$hg.DrawImage($himg, 0, 0, $tw, $th)
$hg.Dispose()
$heroOut = Join-Path $outDir 'hero.jpg'
Save-Jpeg $hb $heroOut 80
$hb.Dispose()
$himg.Dispose()

# ---------- gate thumbnails (crop from the reference mockup) ----------
# Чистая область иллюстрации под строкой «номер + звёзды» (y 542..637), 16:10
$crops = @(
  @{ n = 1; x = 46;  y = 542; w = 152; h = 95 },
  @{ n = 2; x = 240; y = 542; w = 152; h = 95 },
  @{ n = 3; x = 434; y = 542; w = 152; h = 95 },
  @{ n = 4; x = 621; y = 542; w = 152; h = 95 },
  @{ n = 5; x = 816; y = 542; w = 152; h = 95 }
)
$refImg = [System.Drawing.Image]::FromFile($refSrc)
$scale = 2.5
foreach ($c in $crops) {
  $dw = [int][math]::Round($c.w * $scale)
  $dh = [int][math]::Round($c.h * $scale)
  $bmp = New-Object System.Drawing.Bitmap($dw, $dh)
  $g = New-Graphics $bmp
  $dst = New-Object System.Drawing.Rectangle(0, 0, $dw, $dh)
  $src = New-Object System.Drawing.Rectangle($c.x, $c.y, $c.w, $c.h)
  $g.DrawImage($refImg, $dst, $src, [System.Drawing.GraphicsUnit]::Pixel)
  $g.Dispose()
  $dest = Join-Path $outDir ("gate-{0}.jpg" -f $c.n)
  Save-Jpeg $bmp $dest 86
  $bmp.Dispose()
}
$refImg.Dispose()

# ---------- contact sheet ----------
$sheetW = 1200; $cellW = 360; $cellH = 216; $pad = 22
$sheet = New-Object System.Drawing.Bitmap($sheetW, 320)
$sg = New-Graphics $sheet
$sg.Clear([System.Drawing.Color]::FromArgb(245, 242, 235))
$x = 16
for ($i = 1; $i -le 5; $i++) {
  $p = Join-Path $outDir ("gate-{0}.jpg" -f $i)
  $im = [System.Drawing.Image]::FromFile($p)
  $w = 224; $h = [int][math]::Round($im.Height * $w / $im.Width)
  $sg.DrawImage($im, $x, 24, $w, $h)
  $im.Dispose()
  $x += $w + 14
}
$sg.Dispose()
Save-Jpeg $sheet $sheetOut 82
$sheet.Dispose()

Get-ChildItem $outDir | Sort-Object Name | ForEach-Object { "{0,-14} {1,8:N0} bytes" -f $_.Name, $_.Length }
