# picreview.in — Phase 1 website + Revo assistant

The live Picreview website, built from the approved design. It has:

- **Pages:** Home `/`, Try demo `/try-demo` (review simulator and AI website check), Contact `/contact`, 7 industry pages `/industries/<name>`, plus `/privacy`, `/terms` and a 404 page.
- **Languages:** English, हिंदी and ଓଡ଼ିଆ. The site remembers the visitor's choice on every page.
- **Revo chat:** on every page, bottom-right. It answers questions, links to the demo and the website check, and books demo calls.
  - With an Anthropic API key, Revo uses Claude and replies in whatever language the visitor writes.
  - Without a key, Revo answers from a built-in guide in EN, HI and OR, so the chat always works.
- **Demo requests:** forms in the Revo chat and on the Contact page. They go to your email or Google Sheet, or straight to your WhatsApp.
- **SEO:** titles, descriptions, Open Graph image, JSON-LD, `sitemap.xml` and `robots.txt`.

There's no build step on the server. `public/` is plain HTML, CSS and JS, and `api/` holds two small serverless functions.

---

## 1. Fill in your details (required before going live)

Edit **`site.config.json`**, then run the build (step 2):

| Key | What to put |
|---|---|
| `phone_display` | Your phone as shown on the site, e.g. `+91 98765 43210` |
| `whatsapp_number` | WhatsApp number in international form, digits only, e.g. `919876543210` |
| `email` | e.g. `hello@picreview.in` |
| `prices` | `starter`, `growth`, `multi`. Use `"₹999"` for a price (shown with "/month"), or a word like `"Custom"` |
| `social` | Your Instagram, Facebook and YouTube page links |
| `login_url`, `start_url` | Where "Log in" and "Start free" go. For now both go to the contact page. Change them when the app is ready |
| `lead_api` | Set to `true` once you've set up lead delivery (step 4). While it's `false`, demo requests open WhatsApp with the details filled in |

Also fill in `[YOUR COMPANY NAME]`, `[ADDRESS]` and `[DATE]` in `build/pages.py` (privacy and terms text). Have both pages checked before launch.

## 2. Build

You need Python 3. Run:

```bash
npm run build        # same as: python3 build/compile.py design && python3 build/pages.py
python3 build/serve.py   # preview at http://localhost:8080 (the chat uses its built-in answers here)
```

The `design/` folder holds the approved design files. To change text or layout, edit those files (or export them again from the canvas) and run the build again.

## 3. Put it online with Vercel

1. Push this folder to a new GitHub repository. Include the built `public/` folder.
2. In Vercel, go to **Add New → Project** and import the repository. Set **Framework Preset** to **Other**. Leave the build settings as they are: `vercel.json` already sets them (the site is pre-built into `public/`).
3. Under **Settings → Environment Variables**, add:

| Variable | Needed for |
|---|---|
| `ANTHROPIC_API_KEY` | Revo's AI replies (create a key at console.anthropic.com) |
| `REVO_MODEL` | Optional. Defaults to `claude-haiku-5-5` |
| `PUBLIC_PHONE`, `PUBLIC_WHATSAPP`, `PUBLIC_EMAIL` | So Revo can share your contact details |
| `PUBLIC_PRICES` | Optional. One line Revo may quote, e.g. `Starter ₹999/month, Growth ₹2,499/month`. If it's not set, Revo never quotes prices |
| `LEAD_WEBHOOK_URL` | Optional, for leads (step 4) |
| `RESEND_API_KEY`, `LEAD_EMAIL_TO`, `LEAD_EMAIL_FROM` | Optional, for leads by email (step 4) |

4. Click **Deploy**. You get a `*.vercel.app` link you can show clients straight away.

### Connect picreview.in

1. In the Vercel project, open **Settings → Domains** and add `picreview.in` and `www.picreview.in`.
2. At your domain registrar (GoDaddy, Hostinger, BigRock and so on), open the DNS settings:
   - **A** record, host `@`: the IP shown on Vercel's domain card (usually `76.76.21.21`). Delete any other `@` A records first.
   - **CNAME** record, host `www`: the target shown on Vercel's domain card.
3. Wait for DNS to update. This usually takes minutes, sometimes a few hours. Vercel adds HTTPS automatically.
4. Submit `https://picreview.in/sitemap.xml` in Google Search Console.

## 4. Getting demo requests (leads)

Pick one, then set `"lead_api": true` in `site.config.json`, rebuild and redeploy:

- **Google Sheet:** create a Google Apps Script web app that appends the posted JSON to a sheet, and put its URL in `LEAD_WEBHOOK_URL`. Zapier, Make and Slack webhooks also work.
- **Email:** create a free resend.com account, verify picreview.in, then set `RESEND_API_KEY`, `LEAD_EMAIL_TO` (your inbox) and `LEAD_EMAIL_FROM` (e.g. `Picreview <leads@picreview.in>`).

If delivery ever fails, the site falls back to opening WhatsApp, so no lead is lost.

## What Revo knows

Revo's knowledge is in `api/_knowledge.js`. It's plain text, so you can edit it. Revo is told never to invent prices, discounts or results, and never to promise to remove or filter reviews. The built-in answers (used when there's no API key) are in `public/js/revo.js` (`GUIDE`).

## Good to know

- The **AI website check** and the **review simulator** on `/try-demo` use sample data that runs in the browser. They're labelled that way. Real crawling, keyword data and Google Business Profile connections come in the next phase.
- Pages are drawn by JavaScript. Google renders this fine, but pre-rendered HTML would help SEO further in Phase 2.
- File map:
  - `public/js/pr-runtime.js`: renders the design components
  - `public/js/components.js`: generated; don't edit by hand
  - `public/js/revo.js` and `public/css/revo.css`: the chat
  - `api/revo.js`, `api/lead.js`: serverless functions
