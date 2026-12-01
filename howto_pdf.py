# -*- coding: utf-8 -*-
"""앱 사용설명서 인쇄용 A4 두 쪽(앞뒤) PDF — howto/pdf/EPIC21_App_Guide_<언어>.pdf (20개 언어 + ko)

  python3 -m http.server 8765   (허브 폴더에서, 다른 창)
  python3 howto_pdf.py [언어코드 …]

QR 두 개(교재 허브 ?app · 유튜브 구독)는 누르면 바로 열리고 가운데에 👆 표시가 있다.
만든 뒤 python3 howto_tool.py (또는 build.py) 를 다시 돌리면 페이지에 「인쇄용 PDF」 버튼이 생긴다.
"""
import asyncio, base64, io, json, os, sys
import segno
from jinja2 import Environment, FileSystemLoader, select_autoescape
from playwright.async_api import async_playwright
import howto_tool

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = 'http://localhost:8765/'


def qr(url):
    b = io.BytesIO()
    segno.make(url, error='h').save(b, kind='svg', scale=1, border=0, dark='#0F1A36', xmldecl=False)
    return 'data:image/svg+xml;base64,' + base64.b64encode(b.getvalue()).decode()


async def main(codes):
    site = json.load(open(os.path.join(HERE, 'site.json'), encoding='utf-8'))
    hub = site['site_url'].rstrip('/') + '/'
    env = Environment(loader=FileSystemLoader(HERE), autoescape=select_autoescape(['html']))
    tpl = env.get_template('howto_print.html')
    langs = {L['code']: L for L in site['langs']}
    out = os.path.join(HERE, 'howto', 'pdf'); os.makedirs(out, exist_ok=True)
    tmp = os.path.join(HERE, 'howto', '_print'); os.makedirs(tmp, exist_ok=True)
    ysub = site['youtube'].rstrip('/') + '?sub_confirmation=1'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)
        pg = await b.new_page()
        for code in codes:
            L = langs.get(code, {'code': 'ko', 'rtl': False})
            u = site['text'][code]['ui']
            url = hub + ('?app=ko' if code == 'ko' else f'{code}/?app')
            html = tpl.render(h=howto_tool.text(code), u={k: u[k] for k in howto_tool.UKEYS}, hl=code, rtl=L.get('rtl'), root='../../',
                              img=f"../img/{'en' if code == 'ko' else code}/", guide_url=url, guide_short=url.replace('https://', ''),
                              qr_guide=qr(url), qr_yt=qr(ysub), youtube_sub=ysub)
            f = os.path.join(tmp, code + '.html')
            open(f, 'w', encoding='utf-8').write(html)
            await pg.goto(BASE + 'howto/_print/' + code + '.html'); await pg.wait_for_timeout(500)
            over = await pg.evaluate("(()=>{return Math.max(...[...document.querySelectorAll('.page')].map(p=>{const r=p.getBoundingClientRect();return Math.max(...[...p.children].map(c=>c.getBoundingClientRect().bottom))-(r.bottom-38)}))})()")
            dst = os.path.join(out, f'EPIC21_App_Guide_{code}.pdf')
            await pg.pdf(path=dst, format='A4', print_background=True, margin={'top': '0', 'bottom': '0', 'left': '0', 'right': '0'})
            print(code, '넘침 %dpx' % over if over > 0 else 'ok')
        await b.close()
    for f in os.listdir(tmp):
        os.remove(os.path.join(tmp, f))
    os.rmdir(tmp)


if __name__ == '__main__':
    site = json.load(open(os.path.join(HERE, 'site.json'), encoding='utf-8'))
    asyncio.run(main(sys.argv[1:] or ['ko'] + [L['code'] for L in site['langs']]))
