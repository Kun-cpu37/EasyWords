[Console]::OutputEncoding = [Text.Encoding]::UTF8
$ErrorActionPreference = 'Stop'

$srcDir = 'C:\Users\Administrator\Doubao\chats\2026-12-05\yb-electron\ui'
$html   = [IO.File]::ReadAllText("$srcDir\index.html")
$css    = [IO.File]::ReadAllText('F:\yb-mobile\mobile.css')
$js     = [IO.File]::ReadAllText('F:\yb-mobile\mobile.js')

# 1. 换 viewport（适配刘海屏 + 禁双指缩放）
$html = [regex]::Replace($html, '<meta name="viewport"[^>]*>',
  '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">', 1)

# 2. 皮肤样式插到 </head> 前
$styleTag = "<style id=""yb-mobile-skin"">`n" + $css + "`n</style>`n"
$i = $html.IndexOf('</head>')
$html = $html.Substring(0, $i) + $styleTag + $html.Substring($i)

# 3. 手机补丁脚本插到 </body> 前
$scriptTag = "<script>/* yb-mobile-patch */`n" + $js + "`n</script>`n"
$j = $html.LastIndexOf('</body>')
$html = $html.Substring(0, $j) + $scriptTag + $html.Substring($j)

[IO.File]::WriteAllText('F:\yb-mobile\mobile.html', $html, (New-Object Text.UTF8Encoding($false)))
$fi = Get-Item F:\yb-mobile\mobile.html
"built: $($fi.Length) bytes  ($([math]::Round($fi.Length/1MB,2)) MB)"
