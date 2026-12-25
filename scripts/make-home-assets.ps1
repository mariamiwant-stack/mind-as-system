Add-Type -AssemblyName System.Drawing
$src = 'C:\Users\filya\Documents\MultiTool\HomeChats\Chat-371\hero-cinema-bg.jpg'
$outDir = 'C:\Users\filya\Documents\MultiTool\HomeChats\Chat-336\redesign\src\assets\home'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$img = [System.Drawing.Image]::FromFile($src)
$imgW = $img.Width; $imgH = $img.Height

function Save-Jpeg($bmp, $path, $quality) {
  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
  $encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]$quality)
  $bmp.Save($path, $codec, $encParams)
}

# --- full hero resized ---
$heroW = 1800
$heroH = [int]($imgH * $heroW / $imgW)
$heroBmp = New-Object System.Drawing.Bitmap($heroW, $heroH)
$gHero = [System.Drawing.Graphics]::FromImage($heroBmp)
$gHero.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$gHero.DrawImage($img, 0, 0, $heroW, $heroH)
$gHero.Dispose()
Save-Jpeg $heroBmp "$outDir\hero.jpg" 78
$heroBmp.Dispose()

# --- crops: name, xf, yf, wf, targetW ---
$crops = @(
  @('mod-1', 0.47, 0.00, 0.24, 480),
  @('mod-2', 0.37, 0.58, 0.25, 480),
  @('mod-3', 0.60, 0.16, 0.26, 480),
  @('mod-4', 0.43, 0.20, 0.22, 480),
  @('mod-5', 0.64, 0.66, 0.24, 480),
  @('mod-6', 0.08, 0.26, 0.26, 480),
  @('next-left', 0.60, 0.14, 0.22, 360),
  @('next-right', 0.64, 0.64, 0.26, 520),
  @('bento-games', 0.39, 0.52, 0.23, 460),
  @('bento-diary', 0.05, 0.33, 0.26, 460),
  @('bento-seals', 0.49, 0.04, 0.22, 420),
  @('footer-city', 0.00, 0.34, 0.46, 760)
)

foreach ($c in $crops) {
  $name = $c[0]; $xf = [double]$c[1]; $yf = [double]$c[2]; $wf = [double]$c[3]; $tw = [int]$c[4]
  $cx = [int]($imgW * $xf); $cy = [int]($imgH * $yf); $cw = [int]($imgW * $wf)
  if ($cx -lt 0) { $cx = 0 }
  if ($cy -lt 0) { $cy = 0 }
  if ($cx + $cw -gt $imgW) { $cw = $imgW - $cx }
  if ($name -eq 'next-left') { $ch = $cw }                 # 1:1
  elseif ($name -eq 'footer-city') { $ch = [int]($cw * 0.40) }  # wide strip
  else { $ch = [int]($cw * 9 / 16) }
  if ($cy + $ch -gt $imgH) { $ch = $imgH - $cy }
  if ($cw -le 0 -or $ch -le 0) { Write-Output "SKIP $name cw=$cw ch=$ch"; continue }
  $th = [int]($tw * $ch / $cw)
  $bmp = New-Object System.Drawing.Bitmap($tw, $th)
  $gr = [System.Drawing.Graphics]::FromImage($bmp)
  $gr.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $srcRect = New-Object System.Drawing.Rectangle($cx, $cy, $cw, $ch)
  $dstRect = New-Object System.Drawing.Rectangle(0, 0, $tw, $th)
  $gr.DrawImage($img, $dstRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
  $gr.Dispose()
  Save-Jpeg $bmp "$outDir\$name.jpg" 80
  $bmp.Dispose()
}
$img.Dispose()
Get-ChildItem $outDir | Sort-Object Name | Select-Object Name, Length | Format-Table -AutoSize
