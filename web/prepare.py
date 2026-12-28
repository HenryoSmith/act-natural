# makes web/site/play: the test version of the game for playing in a browser, and from an iPhone's Home Screen
import json, os, re, shutil, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, 'site', 'play'); stamp = (sys.argv[1:] or ['dev'])[0][:8]
shutil.rmtree(os.path.join(here, 'site'), ignore_errors=True); shutil.copytree(os.path.join(here, '../app/src/main/assets/game'), out)
subprocess.run([sys.executable, os.path.join(here, '../ios/sounds.py'), out], check=True)
for n in (180, 192, 512): shutil.copy(os.path.join(here, f'icon-{n}.png'), out)
json.dump({'name': 'Act Natural!', 'short_name': 'Act Natural!', 'start_url': './', 'scope': './', 'display': 'standalone', 'background_color': '#17123f', 'theme_color': '#17123f',
           'icons': [{'src': f'icon-{n}.png', 'sizes': f'{n}x{n}', 'type': 'image/png'} for n in (192, 512)]}, open(os.path.join(out, 'app.webmanifest'), 'w'))
HEAD = '''<meta name="robots" content="noindex">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Act Natural!">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="icon" type="image/png" href="icon-192.png">
<link rel="manifest" href="app.webmanifest">
'''
# Safari zooms on a double tap and pops up a menu on a long press, unless told not to. The privacy page is not online yet, so its row is hidden
STYLE = '<style>html,body{touch-action:pan-x pan-y}*{-webkit-touch-callout:none}#sharebox img{-webkit-touch-callout:default}.srow:has(#policy){display:none}</style>\n'
p = os.path.join(out, 'index.html'); page = open(p, encoding='utf8').read()
def swap(a, b):
    global page
    assert page.count(a) == 1, a; page = page.replace(a, b)
swap('width=device-width,', 'width=device-width,viewport-fit=cover,'); swap('<link rel="stylesheet" href="fonts.css">', HEAD + '<link rel="stylesheet" href="fonts.css">'); swap('</head>', STYLE + '</head>')
page = re.sub(r'<meta name="claude:search"[^>]*>\n', '', page)
page, n = re.subn(r'((?:src|href)="[\w/-]+\.(?:js|css))"', rf'\1?v={stamp}"', page); assert n >= 40, n      # so nobody ends up with half of the old version and half of the new one
open(p, 'w', encoding='utf8').write(page); print('ready:', out, n, 'files stamped', stamp)
