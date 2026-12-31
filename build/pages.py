#!/usr/bin/env python3
"""Write the HTML page shells (one per URL) plus sitemap, robots, favicon and legal pages."""
import json, os, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, 'public')
CFG = json.load(open(os.path.join(ROOT, 'site.config.json'), encoding='utf-8'))
D = CFG['domain'].rstrip('/')
VER = str(int(os.path.getmtime(os.path.join(PUB, 'js', 'components.js'))))

LOGO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#0F6B66"/><path d="M22 50 V16 H35 a11 11 0 0 1 0 22 H22" fill="none" stroke="#FFFFFF" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 20.8 L35.53 24.9 L39.9 25.08 L36.47 27.8 L37.64 32.02 L34 29.6 L30.36 32.02 L31.53 27.8 L28.1 25.08 L32.47 24.9 Z" fill="#F0A13A"/><circle cx="47" cy="48" r="5.5" fill="#B4441D" stroke="#FFFFFF" stroke-width="2"/></svg>'

INDUSTRIES = {
    'restaurants': ('Restaurants & cafes', 'Get more Google reviews for your restaurant or cafe. Table QR stands, Instagram followers and AI replies in every Indian language.'),
    'salons': ('Salons & spas', 'More Google reviews for salons, spas and beauty parlours, with stylist-wise QR codes and follower prompts.'),
    'clinics': ('Clinics & doctors', 'Help patients leave genuine Google reviews for your clinic in their own language. No medical data collected.'),
    'retail': ('Retail shops', 'Grow Google reviews and Instagram followers for your shop with counter QR stands and bill QR codes.'),
    'gyms': ('Gyms & fitness', 'Turn happy gym members into Google reviews and Instagram followers, with trainer-wise tracking.'),
    'hotels': ('Hotels & homestays', 'More Google reviews from guests at checkout, by QR, NFC card or WhatsApp link.'),
    'others': ('Every local business', 'Any business with a Google Business Profile can collect more genuine reviews and followers with Picreview.'),
}

PAGES = [
    # path, file, component, props, title, description
    ('/', 'index.html', 'Home', {}, 'Picreview: More Google reviews & followers for local businesses in India',
     'Picreview helps Indian businesses get more genuine Google reviews and Instagram & Facebook followers with QR stands, NFC cards and WhatsApp links. Reviews in 22 Indian languages, AI replies by Revo.'),
    ('/try-demo', 'try-demo.html', 'Simulator', {}, 'Try Picreview free: review simulator & AI website check',
     'Try every Picreview feature yourself: scan a QR, post a review in any Indian language, reply with Revo AI, see the owner dashboard and run a free AI website SEO check.'),
    ('/contact', 'contact.html', 'Contact', {}, 'Contact Picreview: book a free 15-minute demo',
     'Talk to the Picreview team. Book a free demo, ask about plans, or get help setting up Google review QR stands for your business.'),
] + [('/industries/' + k, 'industries/%s.html' % k, 'IndustryPage', {'industry': k}, 'Picreview for %s: more Google reviews' % v[0], v[1]) for k, v in INDUSTRIES.items()]

FONTS = 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,500;1,9..144,600&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Sans+Oriya:wght@400;500;600;700&display=swap'

BASE_CSS = """html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}body{margin:0;background:#FFFFFF}
[id]{scroll-margin-top:84px}img{max-width:100%}
#app:empty::before{content:"";display:block;height:100vh;background:linear-gradient(180deg,#CFE6DF,#F3F6F1)}
.pr-boot{font-family:Inter,system-ui,sans-serif;max-width:46rem;margin:0 auto;padding:3rem 1.25rem;color:#18211F;line-height:1.6}
.pr-boot a{color:#B4441D}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}"""


def client_cfg():
    return {'whatsapp': CFG['whatsapp_number'] if not CFG['whatsapp_number'].endswith('XXXXXXXXXX') else '', 'email': CFG['email'], 'leadApi': bool(CFG.get('lead_api'))}


def head(title, desc, path, extra=''):
    url = D + (path if path != '/' else '/')
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#0F6B66">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Picreview">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{D}/assets/og-image.jpg">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{FONTS}">
<link rel="stylesheet" href="/css/revo.css?v={VER}">
<style>{BASE_CSS}</style>
{extra}</head>
"""


def jsonld():
    org = {
        '@context': 'https://schema.org', '@graph': [
            {'@type': 'Organization', '@id': D + '/#org', 'name': 'Picreview', 'url': D + '/', 'logo': D + '/favicon.svg', 'email': CFG['email'],
             'sameAs': [v for v in CFG['social'].values() if v.count('/') > 3]},
            {'@type': 'SoftwareApplication', 'name': 'Picreview', 'applicationCategory': 'BusinessApplication', 'operatingSystem': 'Web',
             'description': 'Google review and social follower growth tool for local businesses in India, with QR stands, NFC cards, WhatsApp links and AI review replies in 22 Indian languages.',
             'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'INR', 'description': 'Free to start'}, 'publisher': {'@id': D + '/#org'}},
        ]}
    return '<script type="application/ld+json">' + json.dumps(org, ensure_ascii=False) + '</script>\n'


def page(path, comp, props, title, desc):
    noscript = f"""<noscript><div class="pr-boot"><h1>{html.escape(title)}</h1><p>{html.escape(desc)}</p>
<p>Please turn on JavaScript to use this site, or <a href="mailto:{CFG['email']}">email {CFG['email']}</a>.</p>
<p><a href="/">Home</a> · <a href="/try-demo">Try demo</a> · <a href="/contact">Contact</a></p></div></noscript>"""
    return head(title, desc, path, jsonld() if path == '/' else '') + f"""<body>
<div id="app" data-component="{comp}" data-props='{html.escape(json.dumps(props), quote=True)}'></div>
{noscript}
<script>window.PICREVIEW_CONFIG={json.dumps(client_cfg())};</script>
<script src="/js/pr-runtime.js?v={VER}"></script>
<script src="/js/components.js?v={VER}"></script>
<script>(function(){{var a=document.getElementById('app');PR.mount(a,a.getAttribute('data-component'),JSON.parse(a.getAttribute('data-props')||'{{}}'));}})();</script>
<script src="/js/revo.js?v={VER}" defer></script>
</body>
</html>
"""


def simple(path, title, desc, body_html):
    return head(title, desc, path) + f"""<body>
<div class="pr-boot" style="padding-top:2rem">
<a href="/" style="display:inline-flex;align-items:center;gap:.5rem;text-decoration:none;color:#18211F;font-family:Fraunces,serif;font-weight:700;font-size:1.4rem"><img src="/favicon.svg" width="36" height="36" alt="">Pic<span style="color:#0F6B66">review</span></a>
{body_html}
<p style="margin-top:3rem;font-size:.9rem;color:#5F6B67"><a href="/">Home</a> · <a href="/try-demo">Try demo</a> · <a href="/contact">Contact</a></p>
</div>
<script>window.PICREVIEW_CONFIG={json.dumps(client_cfg())};</script>
<script src="/js/revo.js?v={VER}" defer></script>
</body>
</html>
"""


PRIVACY = f"""<h1 style="font-family:Fraunces,serif">Privacy policy</h1>
<p><em>Template: have it checked before launch. Last updated: [DATE].</em></p>
<h2>What we collect</h2>
<p>When you fill in our contact form or the demo form in the Revo chat, we collect the details you type: your name, phone number, email, business name, city and message. We use them only to contact you about Picreview.</p>
<p>When you chat with Revo, your messages are sent to our AI provider to write a reply. Please don't share passwords, card or bank details in the chat.</p>
<p>Your language choice is saved in your browser so the site remembers it. We don't use advertising cookies.</p>
<h2>Reviews</h2>
<p>Picreview opens your business's Google review page. Reviews are written by customers on Google and are covered by Google's own privacy policy.</p>
<h2>Your choices</h2>
<p>To see, correct or delete the details you gave us, email <a href="mailto:{CFG['email']}">{CFG['email']}</a>.</p>
<h2>Contact</h2>
<p>[YOUR COMPANY NAME], [ADDRESS], India. Email: <a href="mailto:{CFG['email']}">{CFG['email']}</a>.</p>"""

TERMS = f"""<h1 style="font-family:Fraunces,serif">Terms of use</h1>
<p><em>Template: have it checked before launch. Last updated: [DATE].</em></p>
<p>This website describes Picreview, a service that helps businesses collect genuine Google reviews and social media followers.</p>
<h2>Genuine reviews only</h2>
<p>Businesses using Picreview must not offer rewards for positive reviews, write reviews themselves, or stop unhappy customers from posting. Every review must come from a real customer, as Google's policies require.</p>
<h2>Demo and AI features</h2>
<p>The Try demo page and the AI website check on this site use sample data to show how the product works. Revo, our AI assistant, can make mistakes; please confirm prices and plan details with our team.</p>
<h2>Contact</h2>
<p>[YOUR COMPANY NAME], [ADDRESS], India. Email: <a href="mailto:{CFG['email']}">{CFG['email']}</a>.</p>"""


def main():
    for path, fname, comp, props, title, desc in PAGES:
        out = os.path.join(PUB, fname)
        os.makedirs(os.path.dirname(out), exist_ok=True)
        open(out, 'w', encoding='utf-8').write(page(path, comp, props, title, desc))
    open(os.path.join(PUB, 'privacy.html'), 'w', encoding='utf-8').write(simple('/privacy', 'Privacy policy · Picreview', 'How Picreview handles your information.', PRIVACY))
    open(os.path.join(PUB, 'terms.html'), 'w', encoding='utf-8').write(simple('/terms', 'Terms of use · Picreview', 'Terms for using the Picreview website.', TERMS))
    open(os.path.join(PUB, '404.html'), 'w', encoding='utf-8').write(simple('/404', 'Page not found · Picreview', 'This page does not exist.',
        '<h1 style="font-family:Fraunces,serif">Page not found</h1><p>Revo looked everywhere. Try the <a href="/">home page</a>, or ask Revo in the chat.</p>'))
    open(os.path.join(PUB, 'favicon.svg'), 'w').write(LOGO)
    urls = [p[0] for p in PAGES] + ['/privacy', '/terms']
    open(os.path.join(PUB, 'sitemap.xml'), 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        ''.join(f'  <url><loc>{D}{u if u != "/" else "/"}</loc></url>\n' for u in urls) + '</urlset>\n')
    open(os.path.join(PUB, 'robots.txt'), 'w').write(f'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: {D}/sitemap.xml\n')
    print('pages written:', len(PAGES) + 3)


if __name__ == '__main__':
    main()
