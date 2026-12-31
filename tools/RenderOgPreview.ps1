$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$bitmap = [System.Drawing.Bitmap]::new(1200,630)
$g = [System.Drawing.Graphics]::FromImage($bitmap)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.Clear([System.Drawing.Color]::FromArgb(7,6,6))
$rng = [System.Random]::new(2027)
function Draw-SparkleBurst($cx,$cy,$radius,$red,$green,$blue) {
    for ($i=0;$i -lt 115;$i++) {
        $angle = $i * 2 * [Math]::PI / 115 + $rng.NextDouble() * .035
        $length = $radius * (.52 + .48 * $rng.NextDouble())
        $dx = [Math]::Cos($angle); $dy = [Math]::Sin($angle)
        for ($j=1;$j -le 4;$j++) {
            $a = [int](18 + 110 * $j / 4)
            $pen = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb($a,$red,$green,$blue),.8)
            $start = $length * (.12 + ($j-1)*.21); $end = $length * (.12 + $j*.21)
            $g.DrawLine($pen,[float]($cx+$dx*$start),[float]($cy+$dy*$start),[float]($cx+$dx*$end),[float]($cy+$dy*$end))
            $pen.Dispose()
        }
        $brush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(210,$red,$green,$blue))
        $g.FillEllipse($brush,[float]($cx+$dx*$length-1),[float]($cy+$dy*$length-1),2,2)
        $brush.Dispose()
    }
}
Draw-SparkleBurst 155 155 170 255 183 72
Draw-SparkleBurst 1025 145 185 255 105 113
Draw-SparkleBurst 1080 470 155 80 205 255
Draw-SparkleBurst 145 495 150 179 121 255
function Draw-CardText($value,$fontName,$size,$color,$y,$height) {
    $font = [System.Drawing.Font]::new($fontName,$size,[System.Drawing.FontStyle]::Bold,[System.Drawing.GraphicsUnit]::Pixel)
    $brush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($color))
    $format = [System.Drawing.StringFormat]::new()
    $format.Alignment = [System.Drawing.StringAlignment]::Center
    $format.LineAlignment = [System.Drawing.StringAlignment]::Center
    $g.DrawString($value,$font,$brush,[System.Drawing.RectangleF]::new(220,$y,760,$height),$format)
    $format.Dispose(); $brush.Dispose(); $font.Dispose()
}
Draw-CardText '✦  SALOM, 2027!  ✦' 'Segoe UI' 23 '#ffe2a0' 48 42
Draw-CardText 'YANGI YIL' 'Georgia' 82 '#fff8e6' 103 95
Draw-CardText 'MUBORAK!' 'Georgia' 82 '#ffcf60' 190 95
Draw-CardText "Eng go‘zal tilaklar siz uchun!" 'Segoe UI' 25 '#ffffff' 292 50
$year = [System.Drawing.Image]::FromFile((Join-Path $root 'gold-year.png'))
$g.DrawImage($year,360,365,480,160)
$year.Dispose()
Draw-CardText 'Hurmat bilan, Dadaxon Atavullayev' 'Segoe UI' 19 '#ffe2a0' 550 42
$g.Dispose()
$bitmap.Save((Join-Path $root 'og-preview.png'),[System.Drawing.Imaging.ImageFormat]::Png)
$bitmap.Dispose()
