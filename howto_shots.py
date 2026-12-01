# -*- coding: utf-8 -*-
"""앱 사용설명서용 화면 사진 — 실제 허브 페이지(언어마다)를 휴대폰 크기로 찍고 번호 표시를 얹는다.

  python3 -m http.server 8765   (허브 폴더에서, 다른 창)
  python3 howto_shots.py [언어코드 …]
  → howto/img/<언어>/top.webp start.webp axes.webp find.webp card.webp map.webp

필요: pip install playwright pillow  (+ 크롬)
허브 화면이 크게 바뀌었을 때만 다시 찍으면 된다.
"""
import asyncio, io, json, os, sys
from PIL import Image
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = 'http://localhost:8765/'
CARD = 'four-seasons'   # 표지가 있는 보통 교재 카드
UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'

# 번호 동그라미 — 글자 없이 숫자만 (어느 언어에도 같은 그림)
MARK = r"""
(items) => {
  document.querySelectorAll('.hx-mark,.hx-ring').forEach(e => e.remove());
  const rtl = document.dir === 'rtl' || document.documentElement.dir === 'rtl';
  for (const [sel, n, pos] of items) {
    const el = document.querySelector(sel); if (!el) continue;
    const r = el.getBoundingClientRect(), sx = scrollX, sy = scrollY;
    const ring = document.createElement('div'); ring.className = 'hx-ring';
    Object.assign(ring.style, {position:'absolute', left:(r.left+sx-4)+'px', top:(r.top+sy-4)+'px', width:(r.width+8)+'px', height:(r.height+8)+'px',
      border:'3px solid #FF4D2E', borderRadius:'14px', zIndex:99998, pointerEvents:'none', boxShadow:'0 0 0 3px rgba(255,255,255,.85)'});
    document.body.appendChild(ring);
    const m = document.createElement('div'); m.className = 'hx-mark'; m.textContent = n;
    let x = (pos||'').includes('l') !== rtl ? r.left + sx - 12 : r.right + sx - 16, y = (pos||'').includes('b') ? r.bottom + sy - 16 : r.top + sy - 12;
    x = Math.max(2, Math.min(x, document.documentElement.clientWidth - 30));
    Object.assign(m.style, {position:'absolute', left:x+'px', top:y+'px', width:'28px', height:'28px', borderRadius:'50%', background:'#FF4D2E',
      color:'#fff', font:'900 16px/28px system-ui,sans-serif', textAlign:'center', zIndex:99999, boxShadow:'0 2px 6px rgba(0,0,0,.35), 0 0 0 2.5px #fff'});
    document.body.appendChild(m);
  }
}"""

def save(png, path, box=None):
    im = Image.open(io.BytesIO(png)).convert('RGB')
    if box: im = im.crop(box)
    im.save(path, 'WEBP', quality=82, method=6)

async def lazy(pg):
    await pg.evaluate("document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager')")
    await pg.wait_for_timeout(900)

async def one(b, code):
    out = os.path.join(HERE, 'howto', 'img', code); os.makedirs(out, exist_ok=True)
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, user_agent=UA, is_mobile=True, has_touch=True)
    await ctx.add_init_script("try{localStorage.setItem('epic21-sub-later', JSON.stringify(Date.now()))}catch(e){}")
    pg = await ctx.new_page()
    await pg.goto(BASE + code + '/'); await pg.wait_for_timeout(1200)
    await pg.add_style_tag(content='.subsheet,.toast{display:none!important}')
    await pg.evaluate("document.getElementById('installBtn').hidden=false")
    # 1) 위쪽 버튼
    await pg.evaluate(MARK, [['#openLangs', 1, 'l'], ['.top .ibtn[href*="youtube"]', 2, ''], ['#qrBtn', 3, ''], ['#installBtn', 4, ''], ['#themeBtn', 5, '']])
    y0 = await pg.evaluate("document.getElementById('openLangs').getBoundingClientRect().top")
    y1 = await pg.evaluate("document.querySelector('.top').getBoundingClientRect().bottom")
    shot = await pg.screenshot(clip={'x': 0, 'y': max(0, y0 - 18), 'width': 390, 'height': y1 - y0 + 40})
    save(shot, os.path.join(out, 'top.webp'))
    await pg.evaluate("document.querySelectorAll('.hx-mark,.hx-ring').forEach(e=>e.remove())")
    # 2) 어디서부터 시작할까요?
    await pg.click('#startBtn'); await pg.wait_for_timeout(700)
    dl = await pg.query_selector('#guideDlg')
    save(await dl.screenshot(), os.path.join(out, 'start.webp'))
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
    # 3) 목적별 카드
    ax = await pg.query_selector('.axes, .axgrid, #axes')
    if not ax:
        ax = await pg.evaluate_handle("(document.querySelector('a[href^=\"#ax-\"]')||document.querySelector('[id^=ax-]')).parentElement")
    await ax.scroll_into_view_if_needed(); await pg.wait_for_timeout(400)
    save(await ax.screenshot(), os.path.join(out, 'axes.webp'))
    # 4) 찾기: 검색 · 수준 · 저장
    await pg.evaluate("document.getElementById('q').scrollIntoView({block:'center'})"); await pg.wait_for_timeout(300)
    await pg.evaluate(MARK, [['label:has(#q)', 1, 'l'], ['#lvs', 2, 'lb'], ['[data-g="__fav"]', 3, '']])
    r = await pg.evaluate("""(()=>{const a=document.querySelector('label:has(#q)').getBoundingClientRect(),b=document.querySelector('[data-g="__fav"]').getBoundingClientRect();return [a.top,b.bottom]})()""")
    shot = await pg.screenshot(clip={'x': 0, 'y': r[0] - 20, 'width': 390, 'height': r[1] - r[0] + 40})
    save(shot, os.path.join(out, 'find.webp'))
    await pg.evaluate("document.querySelectorAll('.hx-mark,.hx-ring').forEach(e=>e.remove())")
    # 5) 교재 카드
    sel = f'article.book[data-slug="{CARD}"]'
    await pg.evaluate(f"""(()=>{{const a=document.querySelector('{sel}');let d=a.closest('details');while(d){{d.open=true;d=d.parentElement.closest('details')}};a.parentElement.querySelectorAll('article.book').forEach(x=>{{if(x!==a)x.style.visibility='hidden'}});a.scrollIntoView({{block:'center'}})}})()""")
    await lazy(pg)
    await pg.wait_for_function(f"(()=>{{const i=document.querySelector('{sel} .cover img');return !i||i.complete}})()", timeout=8000)
    await pg.evaluate(MARK, [[f'{sel} .lv', 1, 'l'], [f'{sel} .vid', 2, 'l'], [f'{sel} .get', 3, 'lb'], [f'{sel} .fav', 4, ''], [f'{sel} .done', 5, 'l'], [f'{sel} [data-share]', 6, 'b']])
    bx = await pg.evaluate(f"(()=>{{const r=document.querySelector('{sel}').getBoundingClientRect();return [r.left,r.top,r.width,r.height]}})()")
    shot = await pg.screenshot(clip={'x': max(0, bx[0] - 14), 'y': bx[1] - 20, 'width': bx[2] + 28, 'height': bx[3] + 40})
    save(shot, os.path.join(out, 'card.webp'))
    # 5-2) 모의고사 카드: 📱✅ 휴대폰으로 풀기
    await pg.evaluate("document.querySelectorAll('.hx-mark,.hx-ring').forEach(e=>e.remove())")
    sel = 'article.book[data-slug="eps-mock1"]'
    await pg.evaluate(f"""(()=>{{const a=document.querySelector('{sel}');let d=a.closest('details');while(d){{d.open=true;d=d.parentElement.closest('details')}};a.parentElement.querySelectorAll('article.book').forEach(x=>{{if(x!==a)x.style.visibility='hidden'}});a.scrollIntoView({{block:'start'}});scrollBy(0,-80)}})()""")
    await lazy(pg)
    await pg.evaluate(MARK, [[f'{sel} .mcta', 1, 'l']])
    bx = await pg.evaluate(f"(()=>{{const r=document.querySelector('{sel}').getBoundingClientRect(),m=document.querySelector('{sel} .mcta').getBoundingClientRect();return [r.left,r.top,r.width,m.bottom-r.top]}})()")
    shot = await pg.screenshot(clip={'x': max(0, bx[0] - 14), 'y': bx[1] - 20, 'width': min(390, bx[2] + 28), 'height': bx[3] + 36})
    save(shot, os.path.join(out, 'mock.webp'))
    # 6) 전체 보기
    await pg.goto(BASE + code + '/map/'); await pg.wait_for_timeout(1000); await lazy(pg)
    await pg.add_style_tag(content='.subsheet,.toast{display:none!important}')
    save(await pg.screenshot(), os.path.join(out, 'map.webp'), box=(0, 0, 780, 1300))
    await ctx.close()
    print('ok', code)

async def main(codes):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)
        for c in codes:
            await one(b, c)
        await b.close()

if __name__ == '__main__':
    site = json.load(open(os.path.join(HERE, 'site.json'), encoding='utf-8'))
    asyncio.run(main(sys.argv[1:] or [L['code'] for L in site['langs']]))
