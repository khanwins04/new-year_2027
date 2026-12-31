$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$root=Split-Path -Parent $PSScriptRoot
$bmp=[System.Drawing.Bitmap]::new(1440,900)
$g=[System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode=[System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint=[System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$g.InterpolationMode=[System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.Clear([System.Drawing.Color]::FromArgb(6,5,5))
$random=[System.Random]::new(2027)
function New-GoldColor([int]$alpha,[int]$r,[int]$green,[int]$b) {
    [System.Drawing.Color]::FromArgb([Math]::Max(0,[Math]::Min(255,$alpha)),$r,$green,$b)
}
function Draw-PreviewLabel([string]$text,[string]$fontName,[float]$size,[string]$hex,[float]$x,[float]$y,[float]$w,[float]$h,[bool]$bold=$false) {
    $fontStyle=if($bold){[System.Drawing.FontStyle]::Bold}else{[System.Drawing.FontStyle]::Regular}
    $font=[System.Drawing.Font]::new($fontName,$size,$fontStyle,[System.Drawing.GraphicsUnit]::Pixel)
    $brush=[System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($hex))
    $fmt=[System.Drawing.StringFormat]::new()
    $fmt.Alignment=[System.Drawing.StringAlignment]::Center;$fmt.LineAlignment=[System.Drawing.StringAlignment]::Center
    $g.DrawString($text,$font,$brush,[System.Drawing.RectangleF]::new($x,$y,$w,$h),$fmt)
    $font.Dispose();$brush.Dispose();$fmt.Dispose()
}
for($i=0;$i -lt 850;$i++) {
    $x=$random.Next(0,1440);$y=$random.Next(0,900);$s=0.5+$random.NextDouble()*1.7
    $brush=[System.Drawing.SolidBrush]::new((New-GoldColor ($random.Next(30,155)) 247 188 100))
    $g.FillEllipse($brush,[float]$x,[float]$y,[float]$s,[float]$s);$brush.Dispose()
}
foreach($burst in @(@(300,220,250),@(1130,470,265),@(1050,145,170),@(310,615,190),@(1260,690,170))) {
    $cx=[float]$burst[0];$cy=[float]$burst[1];$radius=[float]$burst[2]
    for($i=0;$i -lt 112;$i++) {
        $angle=$i/112.0*2*[Math]::PI+$random.NextDouble()*.04
        $length=$radius*(.58+$random.NextDouble()*.42)
        $dx=[Math]::Cos($angle);$dy=[Math]::Sin($angle)
        $pen=[System.Drawing.Pen]::new((New-GoldColor ($random.Next(55,145)) 224 129 59),[float](.6+$random.NextDouble()*.7))
        $points=[System.Collections.Generic.List[System.Drawing.PointF]]::new()
        for($j=0;$j -le 6;$j++) {
            $t=.12+$j/6.0*.88
            $points.Add([System.Drawing.PointF]::new([float]($cx+$dx*$length*$t),[float]($cy+$dy*$length*$t+18*$t*$t)))
        }
        $g.DrawLines($pen,$points.ToArray());$pen.Dispose()
        $ex=$cx+$dx*$length;$ey=$cy+$dy*$length+18
        $spark=[System.Drawing.SolidBrush]::new((New-GoldColor 195 255 207 125))
        $g.FillEllipse($spark,[float]($ex-1.4),[float]($ey-1.4),2.8,2.8);$spark.Dispose()
        for($j=0;$j -lt 2;$j++) {
            $t=.5+$random.NextDouble()*.55
            $spark=[System.Drawing.SolidBrush]::new((New-GoldColor 100 255 167 67))
            $g.FillEllipse($spark,[float]($cx+$dx*$length*$t),[float]($cy+$dy*$length*$t+18*$t*$t),1.3,1.3);$spark.Dispose()
        }
    }
}
$shadePath=[System.Drawing.Drawing2D.GraphicsPath]::new()
$shadePath.AddEllipse(335,56,770,630)
$shade=[System.Drawing.Drawing2D.PathGradientBrush]::new($shadePath)
$shade.CenterColor=(New-GoldColor 185 5 4 3)
$shade.SurroundColors=@((New-GoldColor 0 5 4 3))
$g.FillPath($shade,$shadePath);$shade.Dispose();$shadePath.Dispose()
Draw-PreviewLabel '✦  BAYRAM KECHASI' 'Segoe UI' 12 '#cbb896' 45 27 175 35 $true
Draw-PreviewLabel "Ovoz o‘chiq" 'Segoe UI' 14 '#e7d8bb' 1260 28 135 35
Draw-PreviewLabel '—   SALOM, 2027!   —' 'Segoe UI' 16 '#fff2d6' 0 104 1440 30 $true
Draw-PreviewLabel 'YANGI YIL' 'Georgia' 119 '#fff9e9' 0 135 1440 112 $true
$path=[System.Drawing.Drawing2D.GraphicsPath]::new()
$font=[System.Drawing.FontFamily]::new('Georgia')
$fmt=[System.Drawing.StringFormat]::GenericTypographic
$path.AddString('MUBORAK!',$font,1,119,[System.Drawing.PointF]::new(0,0),$fmt)
$bounds=$path.GetBounds()
$m=[System.Drawing.Drawing2D.Matrix]::new()
$m.Translate([float](720-$bounds.Width/2-$bounds.X),[float](251-$bounds.Y))
$path.Transform($m)
$gold=[System.Drawing.Drawing2D.LinearGradientBrush]::new(
    [System.Drawing.Rectangle]::new(300,250,840,110),
    [System.Drawing.ColorTranslator]::FromHtml('#ffeaa1'),[System.Drawing.ColorTranslator]::FromHtml('#e7a622'),90)
$g.FillPath($gold,$path);$gold.Dispose();$m.Dispose();$path.Dispose();$font.Dispose()
Draw-PreviewLabel 'Yangi yil quvonch, omad va unutilmas lahzalar olib kelsin.' 'Segoe UI' 21 '#e8dfd1' 380 390 680 34
Draw-PreviewLabel "Eng go‘zal tilaklar siz uchun!" 'Segoe UI' 21 '#e8dfd1' 380 423 680 34
$labels=@('KUN','SOAT','DAQIQA','SONIYA')
$values=@('00','18','42','15')
for($i=0;$i -lt 4;$i++){
    $x=515+$i*105
    Draw-PreviewLabel ($values[$i]) 'Georgia' 49 '#fff8e7' $x 479 76 63 $true
    Draw-PreviewLabel ($labels[$i]) 'Segoe UI' 12 '#cfc2aa' $x 548 76 23 $true
    if($i -lt 3){Draw-PreviewLabel ':' 'Georgia' 47 '#e1b655' ($x+76) 480 29 59}
}
$buttonPath=[System.Drawing.Drawing2D.GraphicsPath]::new()
$buttonPath.AddArc(606,604,50,50,90,180);$buttonPath.AddArc(784,604,50,50,270,180);$buttonPath.CloseFigure()
$buttonBrush=[System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml('#f6bf35'))
$g.FillPath($buttonBrush,$buttonPath);$buttonBrush.Dispose();$buttonPath.Dispose()
Draw-PreviewLabel 'Tabrikni ochish  →' 'Segoe UI' 17 '#271708' 606 604 228 50 $true
$year=[System.Drawing.Image]::FromFile((Join-Path $root 'gold-year.png'))
$g.DrawImage($year,465,678,510,170);$year.Dispose()
Draw-PreviewLabel '✦  BAYRAM MUBORAK' 'Segoe UI' 10 '#b89d6a' 36 864 180 25 $true
$bmp.Save((Join-Path $root 'gold-landing-preview.png'),[System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose();$bmp.Dispose()
