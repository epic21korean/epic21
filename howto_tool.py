# -*- coding: utf-8 -*-
"""앱 사용설명서 페이지: <언어>/app/index.html (20개 언어) + app/index.html (한국어, 교사용).
문구: howto/<언어>.json — 설치 단계 문구(ios1·menu 등)는 site.json 의 안내 창 문구를 그대로 쓴다.
화면 사진: howto/img/<언어>/*.webp (howto_shots.py 로 만든다). 인쇄용 PDF: howto/pdf/<언어>.pdf (있으면 버튼이 생긴다).
build.py 가 build_howto() 를 부른다. 이것만 다시 만들 때: python3 howto_tool.py
"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
UKEYS = ['menu', 'ios1', 'ios2', 'ios3', 'inapp', 'inapp_ios', 'pc_menu', 'pc_mac']


def text(code):
    p = os.path.join(HERE, 'howto', code + '.json')
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else None


def title(code):
    t = text(code) or text('en')
    return t['title']


def build_howto(site, env, preview=False):
    site_url = site['site_url'].rstrip('/')
    tpl = env.get_template('howto.html')
    langs = [L for L in site['langs'] if text(L['code'])]
    made = []

    def dims(dirpath):
        try:
            from PIL import Image
            return {f[:-5]: [v // 2 for v in Image.open(os.path.join(dirpath, f)).size] for f in os.listdir(dirpath) if f.endswith('.webp')}
        except Exception:
            return {}

    def render(code, hl, rtl, h, u, outdir, home, root, img, page_url, pdf):
        D = dims(os.path.join(outdir, img))
        alternates = [{'code': L['code'], 'url': f"{site_url}/{L['code']}/app/"} for L in langs] + [{'code': 'ko', 'url': f'{site_url}/app/'}]
        langlinks = [{'code': 'ko', 'name': '한국어', 'href': root + 'app/', 'on': code == 'ko'}] + \
                    [{'code': L['code'], 'name': L['name'], 'href': f"{root}{L['code']}/app/", 'on': L['code'] == code} for L in langs]
        jsonld = {'@context': 'https://schema.org', '@type': 'HowTo', 'name': h['title'], 'description': h['lead'], 'inLanguage': hl, 'url': page_url,
                  'step': [{'@type': 'HowToStep', 'position': i + 1, 'name': h[k]} for i, k in enumerate(['h_install', 'h_top', 'h_start', 'h_find', 'h_card', 'h_test', 'h_map'])],
                  'publisher': {'@type': 'Organization', 'name': 'EPIC21'}}
        out = tpl.render(D=D, h=h, u=u, hl=hl, rtl=rtl, code=code, home=home, root=root, img=img, pdf=pdf, page_url=page_url, site_url=site_url,
                         alternates=alternates, langlinks=langlinks, preview=preview, goatcounter=site.get('goatcounter', ''),
                         youtube=site['youtube'], youtube_sub=site['youtube'].rstrip('/') + '?sub_confirmation=1',
                         jsonld=json.dumps(jsonld, ensure_ascii=False).replace('</', '<\\/'))
        os.makedirs(outdir, exist_ok=True)
        with open(os.path.join(outdir, 'index.html'), 'w', encoding='utf-8') as f:
            f.write(out)
        made.append(page_url)

    def pdf_href(code, rel):
        return rel + f'howto/pdf/EPIC21_App_Guide_{code}.pdf' if os.path.exists(os.path.join(HERE, 'howto', 'pdf', f'EPIC21_App_Guide_{code}.pdf')) else ''

    for L in langs:
        c = L['code']; u = site['text'][c]['ui']
        render(c, c, L.get('rtl'), text(c), {k: u[k] for k in UKEYS}, os.path.join(HERE, c, 'app'), '../', '../../',
               f'../../howto/img/{c}/', f'{site_url}/{c}/app/', pdf_href(c, '../../'))
    # 한국어(교사·기관용): 화면 사진은 영어 페이지 것
    u = site['text']['ko']['ui']
    render('ko', 'ko', False, text('ko'), {k: u[k] for k in UKEYS}, os.path.join(HERE, 'app'), '../', '../',
           '../howto/img/en/', f'{site_url}/app/', pdf_href('ko', '../'))
    return made


if __name__ == '__main__':
    from jinja2 import Environment, FileSystemLoader, select_autoescape
    site = json.load(open(os.path.join(HERE, 'site.json'), encoding='utf-8'))
    env = Environment(loader=FileSystemLoader(HERE), autoescape=select_autoescape(['html']))
    for u in build_howto(site, env):
        print(u)
