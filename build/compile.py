#!/usr/bin/env python3
"""Compile Picreview design components (.dc.html) into public/js/components.js.

Usage: python3 build/compile.py <design_dir>
Reads site.config.json for prices, phone numbers and links.
"""
import json, re, sys, html, os
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'design')
CFG = json.load(open(os.path.join(ROOT, 'site.config.json'), encoding='utf-8'))

COMPONENTS = ['Home', 'ReplyFlow', 'ScaleSection', 'LanguagesSection', 'SeoFeatures', 'ContactSection',
              'Contact', 'Simulator', 'SeoSection', 'IndustryPage', 'Mascot']
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}
ATTR_RE = re.compile(r'''([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?''')

BLOBS = {
    'b5e5a026f0eff4b9b676d7d3b877d956': '/assets/revo-bust.webp',
    '78d3e8ec2d50cdbfcf294174fe2885a9': '/assets/revo-wave.webp',
    'e752f98664429cd1191c6591f4a22b12': '/assets/revo-think.webp',
    '29321aa5369ece925d5c8ab14b08989d': '/assets/revo-laptop.webp',
    '82112af470a3e7698fa356cecbc3b0dd': '/assets/revo-hologram.webp',
}
INDUSTRY_SLUGS = ['Restaurants', 'Salons', 'Clinics', 'Retail', 'Gyms', 'Hotels', 'Others']


class TreeBuilder(HTMLParser):
    """Builds a nested [tag, attrs, children] tree without HTML's table/foster-parent rules,
    keeping attribute name case (viewBox, onClick...)."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = ['#root', {}, []]
        self.stack = [self.root]

    def _attrs(self):
        raw = self.get_starttag_text()
        inner = re.sub(r'^<[^\s>/]+', '', raw)
        inner = re.sub(r'/?>$', '', inner)
        out = {}
        for m in ATTR_RE.finditer(inner):
            name = m.group(1)
            val = m.group(2) if m.group(2) is not None else m.group(3) if m.group(3) is not None else m.group(4)
            out[name] = html.unescape(val) if val is not None else ''
        return out

    def handle_starttag(self, tag, attrs):
        raw = self.get_starttag_text()
        real = re.match(r'<([^\s>/]+)', raw).group(1)
        node = [real, self._attrs(), []]
        self.stack[-1][2].append(node)
        if tag not in VOID and not raw.endswith('/>'):
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        raw = self.get_starttag_text()
        real = re.match(r'<([^\s>/]+)', raw).group(1)
        self.stack[-1][2].append([real, self._attrs(), []])

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i][0].lower() == tag:
                del self.stack[i:]
                return

    def handle_data(self, data):
        if not data:
            return
        if data.strip() == '':
            # keep a single space between inline elements, drop pure-newline whitespace
            if '\n' in data:
                return
            data = ' '
        self.stack[-1][2].append(data)


def rewrite(text):
    def page(m):
        name, frag = m.group(1), m.group(2) or ''
        if name == 'Home':
            return '/' + frag
        if name == 'Simulator':
            return '/try-demo' + frag
        if name == 'Contact':
            return '/contact' + frag
        if name.startswith('Industry-'):
            return '/industries/' + name[9:].lower() + frag
        return m.group(0)
    text = re.sub(r'\b(Home|Simulator|Contact|Industry-(?:' + '|'.join(INDUSTRY_SLUGS) + r'))\.dc\.html(#[\w-]+)?', page, text)
    for k, v in BLOBS.items():
        text = text.replace('/_blob/' + k, v)
    p = CFG['prices']
    text = text.replace('₹[PRICE]', '§PRICE§')
    count = [0]
    def price(m):
        vals = [p['starter'], p['growth'], p['multi']]
        v = vals[min(count[0], 2)]
        count[0] += 1
        # a non-rupee value ("Custom", "Free") replaces the "/month" suffix too
        return v + m.group(1) if v.strip().startswith('₹') else v
    text = re.sub(r'§PRICE§(<span[^>]*>\{\{t\.perMonth\}\}</span>)?', lambda m: price(type('M', (), {'group': lambda self, i: m.group(1) or ''})()), text)
    wa = CFG['whatsapp_number']
    text = re.sub(r'(\+91\s?)?\[YOUR NUMBER\]', lambda m: CFG['phone_display'], text)
    text = text.replace('hello@picreview.io', CFG['email'])
    text = text.replace('href="#whatsapp"', 'href="https://wa.me/%s" target="_blank" rel="noopener"' % wa)
    for s in ('instagram', 'facebook', 'youtube'):
        text = text.replace('href="#%s"' % s, 'href="%s" target="_blank" rel="noopener"' % CFG['social'][s])
    text = text.replace('href="#login"', 'href="%s"' % CFG['login_url'])
    text = text.replace('href="#start"', 'href="%s"' % CFG['start_url'])
    text = text.replace('href="#signup"', 'href="%s"' % CFG['start_url'])
    text = text.replace('href="#privacy"', 'href="/privacy"').replace('href="#terms"', 'href="/terms"')
    text = text.replace('picreview.io', 'picreview.in')
    return text


CONTACT_OLD = "this.setState(ok ? { sent: true, err: false } : { err: true });"
CONTACT_NEW = """if (!ok) { this.setState({ err: true }); return; }
        const C = window.PICREVIEW_CONFIG || {};
        const lead = { name: f.name, phone: f.phone, email: f.email, business: f.biz, city: f.city, type: f.type, message: f.msg, topics: (this.state.topics || []).join(','), lang: this.props.uiLang, source: 'contact-form' };
        const waText = 'Hi Picreview, I would like a demo.\\nName: ' + f.name + '\\nPhone: ' + f.phone + (f.biz ? '\\nBusiness: ' + f.biz : '') + (f.city ? '\\nCity: ' + f.city : '') + (f.msg ? '\\nMessage: ' + f.msg : '');
        if (C.leadApi && window.PRLead) {
          this.setState({ err: false });
          window.PRLead(lead).then((sent) => { if (sent) this.setState({ sent: true, err: false }); else if (window.PRWhatsApp && C.whatsapp) { window.location.href = window.PRWhatsApp(waText); } else this.setState({ err: true }); });
        } else {
          if (window.PRWhatsApp && C.whatsapp) window.open(window.PRWhatsApp(waText), '_blank', 'noopener');
          this.setState({ sent: true, err: false });
        }"""


def compile_one(name):
    text = rewrite(open(os.path.join(SRC, name + '.dc.html'), encoding='utf-8').read())
    if name == 'ContactSection':
        assert CONTACT_OLD in text
        text = text.replace(CONTACT_OLD, CONTACT_NEW)
    body = re.search(r'<x-dc>(.*)</x-dc>', text, re.S).group(1)
    helmet = re.search(r'<helmet>(.*?)</helmet>', body, re.S)
    links, css = [], ''
    if helmet:
        h = helmet.group(1)
        links = [html.unescape(x) for x in re.findall(r'<link[^>]+href="([^"]+)"', h)]
        css = '\n'.join(re.findall(r'<style>(.*?)</style>', h, re.S))
        css = re.sub(r'body\{margin:0\}', '', css)
        body = body.replace(helmet.group(0), '')
    script = re.search(r'<script type="text/x-dc"[^>]*data-props=\'([^\']*)\'[^>]*>(.*?)</script>', text, re.S)
    if not script:
        script = re.search(r'<script type="text/x-dc"[^>]*>(.*?)</script>', text, re.S)
        props_json, code = '{}', script.group(1)
    else:
        props_json, code = script.group(1), script.group(2)
    defaults = {}
    for k, v in json.loads(html.unescape(props_json) or '{}').items():
        if k.startswith('$'):
            continue
        if isinstance(v, dict) and 'default' in v:
            defaults[k] = v['default']
    tb = TreeBuilder()
    tb.feed(body)
    tb.close()
    return {'tree': tb.root[2], 'code': code, 'css': css, 'links': links, 'defaults': defaults}


def main():
    out = ['/* Generated by build/compile.py from the Picreview design. Do not edit by hand. */']
    for name in COMPONENTS:
        d = compile_one(name)
        out.append('PR.register(%s, %s);' % (json.dumps(name), json.dumps(d, ensure_ascii=False, separators=(',', ':'))))
        print('compiled', name, len(json.dumps(d)))
    open(os.path.join(ROOT, 'public', 'js', 'components.js'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')


if __name__ == '__main__':
    main()
