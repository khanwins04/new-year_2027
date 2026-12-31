$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -Path (Join-Path $PSScriptRoot 'RenderGold.cs')
$width=1200
$height=400
$mask=[System.Drawing.Bitmap]::new($width,$height,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$graphics=[System.Drawing.Graphics]::FromImage($mask)
$graphics.SmoothingMode=[System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$path=[System.Drawing.Drawing2D.GraphicsPath]::new()
$font=[System.Drawing.FontFamily]::new('Arial Black')
$path.AddString('2027',$font,0,300,[System.Drawing.PointF]::new(0,0),[System.Drawing.StringFormat]::GenericTypographic)
$bounds=$path.GetBounds()
$matrix=[System.Drawing.Drawing2D.Matrix]::new()
$matrix.Translate(-$bounds.X,-$bounds.Y)
$matrix.Scale(1060/$bounds.Width,332/$bounds.Height,[System.Drawing.Drawing2D.MatrixOrder]::Append)
$matrix.Translate(70,34,[System.Drawing.Drawing2D.MatrixOrder]::Append)
$path.Transform($matrix)
$outline=[System.Drawing.Pen]::new([System.Drawing.Color]::White,7)
$outline.LineJoin=[System.Drawing.Drawing2D.LineJoin]::Round
$graphics.DrawPath($outline,$path)
$graphics.FillPath([System.Drawing.Brushes]::White,$path)
$graphics.Dispose()
$rect=[System.Drawing.Rectangle]::new(0,0,$width,$height)
$bits=$mask.LockBits($rect,[System.Drawing.Imaging.ImageLockMode]::ReadOnly,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$bytes=[byte[]]::new($width*$height*4)
[System.Runtime.InteropServices.Marshal]::Copy($bits.Scan0,$bytes,0,$bytes.Length)
$mask.UnlockBits($bits); $mask.Dispose()
$render=[RenderGold]::Render($bytes,$width,$height)
$image=[System.Drawing.Bitmap]::new($width,$height,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$bits=$image.LockBits($rect,[System.Drawing.Imaging.ImageLockMode]::WriteOnly,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
[System.Runtime.InteropServices.Marshal]::Copy($render,0,$bits.Scan0,$render.Length)
$image.UnlockBits($bits)
$image.Save((Join-Path (Split-Path -Parent $PSScriptRoot) 'gold-year.png'),[System.Drawing.Imaging.ImageFormat]::Png)
$image.Dispose(); $outline.Dispose(); $matrix.Dispose(); $path.Dispose(); $font.Dispose()
