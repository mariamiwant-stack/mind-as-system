Add-Type -AssemblyName System.Drawing
$dir = 'C:\Users\filya\Documents\MultiTool\HomeChats\Chat-336\redesign\src\assets\home'
$names = @('mod-1','mod-2','mod-3','mod-4','mod-5','mod-6','next-left','next-right','bento-games','bento-diary','bento-seals','footer-city')
$cellW = 300; $cellH = 190; $cols = 3; $rows = 4
$sheet = New-Object System.Drawing.Bitmap(($cellW*$cols), ($cellH*$rows))
$g = [System.Drawing.Graphics]::FromImage($sheet)
$g.Clear([System.Drawing.Color]::FromArgb(30,30,30))
$font = New-Object System.Drawing.Font('Consolas', 12, [System.Drawing.FontStyle]::Bold)
$brush = [System.Drawing.Brushes]::White
for ($i = 0; $i -lt $names.Length; $i++) {
  $p = Join-Path $dir ($names[$i] + '.jpg')
  if (-not (Test-Path $p)) { continue }
  $im = [System.Drawing.Image]::FromFile($p)
  $col = $i % $cols; $row = [int][math]::Floor($i / $cols)
  $xg = $col * $cellW; $yg = $row * $cellH
  $scale = [math]::Min(($cellW - 12) / $im.Width, ($cellH - 30) / $im.Height)
  $dw = [int]($im.Width * $scale); $dh = [int]($im.Height * $scale)
  $g.DrawImage($im, ($xg + 6), ($yg + 22), $dw, $dh)
  $g.DrawString($names[$i], $font, $brush, $xg + 6, $yg + 3)
  $im.Dispose()
}
$g.Dispose()
$out = 'C:\Users\filya\Documents\MultiTool\HomeChats\Chat-371\home-assets-sheet.jpg'
$sheet.Save($out, [System.Drawing.Imaging.ImageFormat]::Jpeg)
$sheet.Dispose()
Write-Output "saved $out"
