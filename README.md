# Happy Little Pasture

A fake company website ("Llamalytics") for testing Qualified Piper installs, the way the
`/test/<team_id>` pages in fireball do, but as a plain static site you control. It runs two ways
from the same files:

- **Locally** with a small Express server, pointed at your local fireball.
- **On GitHub Pages**, pointed at `app1.qualified-dev.com` (QA = team 3, 642 = team 642).

The copy is corporate jargon with Bob Ross mixed in. The art is llamas with perms.

## Run it locally

```sh
mise install        # Node 24, from mise.toml
# or, with nvm: nvm install && nvm use   (Node 24, from .nvmrc)
npm install
npm start           # http://localhost:4600
```

`npm run dev` restarts the server when `server.js` changes. Site files are served with caching
off, so a reload always picks up an edit. Set `PORT` to use another port.

By default, a page served from `localhost` loads Piper from local fireball (`env=local` in
[site/config.js](site/config.js): `http://localhost:34214`, team 1). Use `?env=qa` for team 3
or `?env=642` for team 642. Run `mise exec -- node --test` to check the environment routes.

## Publish it on GitHub Pages

1. Create an empty repo on your own GitHub profile (for example `happy-little-pasture`). Don't add a
   README or license, so the first push is clean.
2. Push this repo:

   ```sh
   git remote add origin git@github.com:<you>/happy-little-pasture.git
   git push -u origin main
   ```

3. In the repo, open **Settings > Pages** and set **Source** to **GitHub Actions**. The
   [workflow](.github/workflows/pages.yml) publishes `site/` on every push to `main`. The site is
   at `https://<you>.github.io/happy-little-pasture/`.

## Connect the QA teams (app1.qualified-dev.com)

1. **Token.** Copy the token from the install snippet at
   `https://app1.qualified-dev.com/settings/setup` (the `qualified.js?token=...` value) into
   `environments.qa.token` (team 3) or `environments["642"].token` (team 642) in
   [site/config.js](site/config.js). Regenerate the self-hosted pages after changing tokens. The token is
   public: it ships in every customer's page source. To try it before committing, add
   `?token=<token>` to the URL. Both widget tokens are already set.
   The 24-character Demo Tool API Token on Backstage's Demo Utilities tab is a different,
   private token for the Chrome extension. `qualified.js` answers it with an empty `;`, and it
   doesn't belong in this public repo.
2. **Allowlisted domains.** For each team that restricts domains, check that its allowlist includes:
   - `<you>.github.io` for GitHub Pages
   - `localhost:4600` if you also want to use QA teams from the local server
3. Open the GitHub Pages URL. Off localhost, the page defaults to `env=qa`.

Local team 1: if its allowlist is empty, every domain is allowed. If it has entries, add
`localhost:4600`.

## Publishing the self-hosted QA pages

GitHub Pages publishes only `site/`, so the generator and its inputs live alongside it in this repo.
Like a customer's self-hosted install, the QA package is committed into the site and served from
it:

- `site/qualified-qa/`: the QA package (head and widget JS, CSS, fonts and `daily/`), with QA's
  hosts baked in. The `.unminified` debug copies aren't committed.
- The QA pages that work from github.io (`publish: true` in
  [scripts/self-hosted/pages.mjs](scripts/self-hosted/pages.mjs)): `self-hosted.qa.html`,
  `self-hosted-no-init.qa.html`, `self-hosted-token-head.qa.html`, `self-hosted-params.qa.html` and
  `cdn-host-prod.qa.html` for team 3, plus the matching `.642.html` pages for team 642.
- `site/cdn/qa/` for the Prod CDN page.

To update what Pages serves: `npm run self-hosted -- --export`, then commit `site/qualified-qa/`,
both sets of five pages (`.qa.html` and `.642.html`) and `site/cdn/qa/`, and push. Re-exports change the head, widget and CSS
filenames, so commit the deletions too.

Local pages, the test CDN page and the GTM pages need localhost, so they stay git-ignored. On
github.io the menu sends each item to its published QA page (CDN host opens the Prod CDN page) and
disables GTM, the Local environment and the Test CDN option. The sub-menu's init toggles work there
too, because they only change the page's URL.

## Test-page menu

The header menu has one link per test page, and the current one is highlighted. It's left-aligned
at the same offset on every page, so it doesn't move between pages or when docking narrows the
page; page options (environment, visitor state, variants) live in the sub-menu below it. Together they
cover every install path explicitly: **Hosted** (Qualified serves everything), **Self-hosted**
(the customer serves the package), **CDN host** (the package comes from a CDN origin; a mock CDN
here, not production) and **GTM** (the hosted snippet runs from a Google Tag Manager tag; a mock
GTM here).

The **Self-hosted** button opens a sub-menu (like Components) with the four ways a self-hosted
site loads the head script, one page each:

| # | Menu item | Page | In `<head>` |
| --- | --- | --- | --- |
| 1 | Head, no init | `self-hosted-no-init.html` | the package's `qualified-head-*.js`, no token, no init |
| 2 | Head with token | `self-hosted-token-head.html` | Qualified's `qualified-head.js?token=`, no init |
| 3 | Head with params | `self-hosted-params.html` | `qualified-head-*.js?docking_autoInit=1&docking_<option>=...&sentinel_autoInit=1`, no inline init |
| 4 | Head, no token + docking.init() | `self-hosted.html` | `qualified-head-*.js` (no token) + the README's inline `qualified.docking.init({...})` and `sentinel.init()` |

Pages 3 and 4 carry the same options: the build reads the README's `docking.init({...})` and
writes each option as a `docking_<option>` parameter on page 3's head script, as some customers
install it. The head reads them from its own `<script src>`.

### Brand

The site's brand is the Salesforce brand refresh's palette (Brand Guidelines and Toolkits 2026,
"Color: standard core usage"), sampled from the guide and saved as the `--brand-*` tokens at the
top of `site/css/site.css`. Use about 80% primary blues, as gradients or solids, and 20% accents,
as a pop of colour.

| Primary blues | | Accents | |
| --- | --- | --- | --- |
| Navy | `#001E5B` | Purple | `#D17DFE` |
| Deep blue | `#032AC0` | Pink | `#FF538A` |
| Blue (the brand colour) | `#066AFE` | Yellow | `#FCC006` |
| Sky | `#00B3FF` | Teal | `#06E1CB` |
| Light sky | `#90D0FE` | | |
| Ice | `#EAF5FE` | | |

The default theme (Hosted, the component pages and the library) is built from them: blue for
buttons, links and the current page, navy text on ice, and the hero gradient navy to blue to sky.
Accents used as small text are darkened to read on white (the pink eyebrows are `#C4245E`). The
Meeting booker's brand colour defaults to the brand blue. The themed test pages keep their own
palettes, and the llama illustrations keep the character sheet's warm colours.

Each page's hero band is its theme's vibrant gradient (`--hero-top`, `--hero-mid`, `--hero-bottom` in
`site/css/site.css`) with the grainy clouds in `site/img/hero-clouds.svg` over it, in the brand refresh's
style: pink for Sparkleforce, teal for Rainbowforce, purple for Glitterforce, navy to brand blue for
Starforce, steel blue for Cloudforce,
green for AlpacalpyseForce, and the brand blue for Hosted and the component pages.

| Menu | Page | Look |
| --- | --- | --- |
| Hosted | `index.html`: hosted install from `config.js` (`?install=` variants in the footer harness) | Brand blue |
| Self-hosted (sub-menu) > 1. Head, no init | `self-hosted-no-init.html`: self-hosted head, no token, no init | Rainbowforce rainbow |
| Self-hosted > 2. Head with token | `self-hosted-token-head.html`: `qualified-head.js?token=` head + self-hosted widget | Glitterforce violet |
| Self-hosted > 3. Head with params | `self-hosted-params.html`: self-hosted head with the init as `docking_*` params | Starforce: brand navy, deep blue and yellow; reuses Cloudforce and Glitterforce art |
| Self-hosted > 4. Head, no token + docking.init() | `self-hosted.html`: self-hosted head + the README's inline init | Sparkleforce pink |
| CDN host | `cdn-host.html` (test CDN) / `cdn-host-prod.html` (prod-like CDN), copied init | Cloudforce sky |
| GTM | `gtm.html` (docking script in `<head>`) / `gtm-docking-in-gtm.html` (docking script inside the GTM tag) | AlpacalpyseForce sunset |
| Components | A sub-menu that opens on click: **All components** (`library.html`, a card per component page with a live preview), then the pages in alphabetical order: **Calendar** (`calendar.html`, the booker's timeline entries), **Cards** (`cards.html`, shared offer and shared content cards), **Cold start questions** (`cold-start.html`, the suggestions above the composer), **Composer** (`composer.html`, where the visitor types), **Form fields** (`form-fields.html`, every field request state by display mode and theme), **Meeting booker** (`components.html`, the booker before and after QAI-6749), **Messages** (`messages.html`, the chat timeline in eight conversations), **Multimodal** (`multimodal.html`, the messenger markup for QAI-6788's header hooks), **Post-call survey** (`survey.html`, the rating pill and feedback form), **Presented content** (`presented.html`, deck, video and slide cards) and **Preview bubble** (`preview.html`, the pounce beside the collapsed messenger) | Brand blue |

- **Environment: Local | QA | 642** (in the page sub-menu) switches teams. On Hosted it sets
  `?env=` and keeps test parameters, clearing any manual token or host override. Every generated
  page has a `<page>.qa.html` (team 3) and `<page>.642.html` (team 642) version. Both share the
  QA bundle in `site/qualified-qa/`. That copy has the widget's baked-in API, WebSocket
  and CDN hosts swapped for QA's, as a package downloaded from QA would have. QA's values are
  fetched from QA's `qualified.js` on each build, with
  [scripts/self-hosted/qa-environment.json](scripts/self-hosted/qa-environment.json) as the
  fallback.
- **Visitor state: Keep | Reset on load** (every test page's sub-menu): **Reset on load** adds
  `?q_state=false`, and [site/js/reset-state.js](site/js/reset-state.js), loaded first in `<head>`,
  clears Qualified's `__q_state_*` cookies and saved messenger UI state (`__qualified_ui_state_*` in
  sessionStorage) before any Qualified script runs. Every load, including a reload, is then a new
  visitor, without a fresh incognito window. `window.__PASTURE_STATE_RESET__` lists what it cleared.
- **Page sub-menu**: each generated page has a bar at the top of `<main>` with its own options.
  Variant pages link to their twin there (CDN: Test | Prod, Docking script loaded by: HTML head |
  GTM). Pages with an inline copied init (4. Head, no token + docking.init(), both CDN pages) also get **Pin beneath header:
  true | false** and **Loading skeleton: true | false**. Those set `?underNav=` and `?skeleton=`,
  which [site/js/init-overrides.js](site/js/init-overrides.js) merges into the copied
  `docking.init({...})` before first paint. It's a test-harness script loaded right after the
  head script, so the README's install block stays verbatim. To run the init as downloaded, open
  the page from the menu again (no query). Pages 1 and 2 have no init to change. Page 3's options are
  in the head script's URL, read while it runs, before any later script could change them, so it has
  no toggles either.
- **CDN: Test / Prod** (CDN host sub-menu) switches where the package comes from:
  - **Test CDN**: a mock CDN on its own origin, `http://localhost:4601/<local|qa>/`, which
    `npm start` also runs (set `CDN_PORT` to move it, `CDN_PORT=0` to turn it off). It serves
    `cdn-test/`, cross-origin with CORS headers, like a real CDN.
  - **Prod CDN**: this site's own `/cdn/<local|qa>/` endpoint, which GitHub Pages also publishes.
    `site/cdn/qa/` isn't ignored by git, so you can commit it to publish the bundle you're
    testing (about 5MB). `site/cdn/local/` is ignored, because it only works against local fireball.
  - Both CDN copies hold only the head JS, widget JS, CSS and `woff2` fonts, without `daily/`,
    so voice and video calls don't work from them.
- **Docking script loaded by: HTML head / GTM** (GTM sub-menu) switches where the docking
  script goes:
  - **HTML head**: the Settings card's GTM install, `docking.js?token=` directly in `<head>` before
    the GTM container, with the standard Qualified snippet in a GTM tag.
  - **GTM**: the docking script inside the GTM tag too, the placement the Settings card warns
    against. It can only reserve space when the tag fires, after first paint.
- **Mock GTM**: [scripts/self-hosted/mock-gtm.js](scripts/self-hosted/mock-gtm.js) copies what
  GTM does to a page. Google's container snippet loads `gtm.js?id=GTM-PASTURE-<ENV>[-ALL]` from the
  mock CDN origin, and its Custom HTML tags fire on All Pages (`gtm.js`) and are appended to
  `<body>` with their scripts re-created, so they run late and aren't parser-inserted. The
  containers are generated into `cdn-test/gtm/`. `window.__PASTURE_GTM__.fired` lists what fired
  and when.
- **Timing**: `?delay=<ms>` on any `localhost:4601` URL holds that response. `GTM_DELAY_MS=<ms>
  npm start` slows the mock GTM container by default.
- **Themed art**: each generated page has its own logo, hero, feature illustrations and team
  portraits from [site/img/themes/](site/img/themes/), mapped to pages by
  [site/img/themes/asset-map.json](site/img/themes/asset-map.json) (Cloudforce and
  AlpacalpyseForce each cover both of their pages). `npm run self-hosted` swaps the image URLs at
  build time, keeping each image's existing width, height and alt text, so nothing changes after
  load. The build fails if a page image has no replacement or its aspect ratio differs. Hosted and
  the Components page keep the original Llamalytics art. `art/themes-preview.png` shows all five sets.
- **Components** is a disclosure button, not a link. Click, Enter or Space opens its list; Escape, a
  click outside or tabbing away closes it. The list is static HTML in every page (a manual
  `popover`), so it opens in the top layer, above a docked Piper, and moves nothing. The button
  is highlighted on either of its pages.
- **Compact menu, below 1040px** (a page docked beside Piper rather than beneath the header, a
  tablet or a phone): the links fold into a static **Menu** button at the right of the header, which
  opens the whole menu as a top-layer dropdown above a docked Piper. Self-hosted, Offers and
  Components open from inside it. Escape closes an open sub-menu, then the menu; so do a click
  outside, tabbing away and a resize. Docking rewrites the `@media` rule to the docked page width, so
  on a 1440px screen the docked page (1040px) keeps the full bar and a 1280px screen (880px) gets
  the Menu button. [site/js/nav.js](site/js/nav.js) checks the button's CSS, not `matchMedia`,
  which docking doesn't rewrite.
- Only local builds, the mock GTM pages and the test CDN are disabled on GitHub Pages.
- Names, H1s and eyebrows for the generated pages are in
  [scripts/self-hosted/pages.mjs](scripts/self-hosted/pages.mjs). Colours are the
  `html[data-page]` blocks in [site/css/site.css](site/css/site.css). The menu is static HTML;
  [site/js/nav.js](site/js/nav.js) only sets attributes on the Hosted page, so it never moves the
  layout.
- Compare Theme settings on Hosted with `install=head-token` or Self-hosted 2. Self-hosted 3,
  Self-hosted 4 and the CDN page use their own fixed parameters or init instead.

## Piper data inspector

Add `?inspect=1` to any page that installs Piper (Hosted and every generated page) to see what the
page received from Qualified and where each piece came from, without opening devtools. Without it
the page only gets a small "Inspect what Piper received" link at the bottom. The panel
(`#inspector`, at the end of `<main>`) has two parts.

### What the browser received

Recorded from the start of the page load by [site/js/inspect-early.js](site/js/inspect-early.js),
which is in each page's `<head>` right after `reset-state.js`, before Piper's scripts. Only
requests that leave the site, and the site's self-hosted packages (`/qualified*`, `/cdn/`), are
recorded. Each fetch, XHR and cable frame gets a role (`roleOf` in the shared block), and the panel
lists only what decides what Piper shows:

| Group | What's in it | How |
| --- | --- | --- |
| Decision calls | fetch and XHR calls that decide what Piper shows (`configuration`, `cookie_consent_policy`, ...): method, URL, status, the response headers the page may read, what was sent and the body | fetch reads `response.clone()`; XHR reads the response after `loadend` |
| WebSocket | the cable frames that decide what Piper shows: `welcome`, `confirm_subscription`, `reject_subscription`, `disconnect`, `widgetEvent`, `personalizeWebsite`, `initOffers`, `initState`, `stateUpdate`, each with its channel | an extra `message` listener on the socket |
| Counted, not decisions | `visitor_events` reporting calls, conversation frames (messages, read receipts, responses) and pings: counts by name only | the same recorders |
| Cookies and storage | names and sizes only, never values | `document.cookie`, `localStorage`, `sessionStorage` |

Scripts, stylesheets, images and fonts aren't listed: they don't decide anything, and the browser
can't read their headers anyway.

The wrappers are observe-only: the page and Piper get the original promise, request and socket,
and recording errors are swallowed. Checked on Hosted (local): with `?inspect=1` the panel shows
the three groups and no UUIDs, emails or connection tokens; without it there's no panel, `fetch`,
`XMLHttpRequest` and `WebSocket` are the browser's own, and Piper docks the same way.

### Every header: the local report

A page can't read most of Qualified's response headers: its responses expose none to other origins
(`access-control-expose-headers` is empty), and a `<script>` load exposes none at all. So the
headers (`cache-control`, `etag`, `cf-cache-status`, `x-request-id`, `x-runtime`, `vary`, ...)
come from a report that runs outside the page:

```sh
npm run inspect -- index.html                       # a page on the local server (localhost:4600)
npm run inspect -- self-hosted-params.qa.html --wait=20
npm run inspect -- https://lesliedoherty-qualified.github.io/happy-little-pasture/
```

[scripts/inspect.mjs](scripts/inspect.mjs) opens the page in headless Chrome with a fresh profile and
records every request to Qualified through the DevTools Protocol: request and response headers,
status, cache, timing, the bodies of the decision and reporting calls, and the cable handshake and
frames. After `--wait` seconds (12 by default) it reads what Piper made of it from the page: the
install, the head's saved settings, whether it's docked and the initialize config. The terminal
summary has a `decided:` line for each decision (for example the saved settings the head applied,
`initialize config inline: 60 keys, 51 feature flags on`, `cookie_consent_policy:
{"requiresCookieConsent":false}`). The full report is written to
`inspect-reports/<time>-<page>.html` and `.json`.

- **Browser:** it uses `CHROME=` if set, then Playwright's headless shell
  (`npx playwright install chromium-headless-shell`), then Chrome for Testing, and Google Chrome
  last. A managed Google Chrome (Chrome Enterprise cloud policy, as on Salesforce Macs) shuts its
  DevTools port about five seconds after it starts. The script says so and stops instead of hanging.
- **QA pages:** QA turns a `HeadlessChrome` user agent away as a bot: the cable opens, gets a
  `disconnect` frame and the widget never starts. On QA-backed pages (`.qa.html` and the published
  site) the report shows only the head script, the `configuration` call and the refused cable. The
  report doesn't disguise its user agent, so check Piper's own behaviour on QA in a normal browser.
- **Redaction:** the same rules as the panel. The report loads the `BEGIN SHARED` / `END SHARED`
  block of `inspect-early.js`, so the two can't drift apart. Cookies show names only.

### What Piper made of it

[site/js/inspector.js](site/js/inspector.js) reads Piper's own objects once it has started:

| Section | Source | How it's read |
| --- | --- | --- |
| Install | page HTML | the head and widget `<script>` URLs, and the docking options in the head's URL |
| Saved settings the head applied | `qualified-head.js` | the head's own `docking.init` call, recorded by `piper-loader.js` (Hosted, `install=head-token`) |
| Team config | `qualified.js` | `widget.config`: the config `qualified.js` passes to `initialize` inline (or fetches from `/configuration` when incomplete) |
| Messenger state | messenger store | the PiperX store's signals after processing: conversations, messages, cold start questions, privacy, orb, modes |
| Offers | WebSocket `initOffers` | `widget.channel.on("initOffers")`, or the recorded `initOffers` frame when that arrived first |
| Messages from the server | WebSocket | `widget.channel.on("multimodal")` (and `"received"`) as Piper handles them |
| Events | `handleEvents` | the public `qualified("handleEvents", fn)` command |

`window.qualified.widget` is an internal (`Widget#exposeDebugging`), not a supported API, so the
panel says "not available" if it's missing. It's only set once the widget has connected, so
`initState` usually arrives before Piper's part can listen. The browser part has that frame.

### Safety

- Nothing leaves the page: no requests, no storage. **Copy as JSON** puts the redacted view on the
  clipboard.
- The local report only loads the page, like a visitor would, and writes to `inspect-reports/`, which
  is git-ignored, so reports are never published. A QA page creates a QA visitor.
- Data is shown as text (`textContent`), never parsed as HTML, so a payload can't run anything.
- Redaction happens before anything is kept. Keys that name emails, phones, IPs, visitor, session
  or conversation IDs, cookies, secrets and `*_token`s (ActionCable's `connection_token`) are
  redacted. Emails, phone numbers and UUIDs in any string become `[email]`, `[phone]` and
  `[id]` (the report keeps `x-request-id`, a per-request ID, so a request can be traced). Settings that
  decide what Piper shows, such as `requiresCookieConsent` and `hostname`, aren't redacted. URL query values are redacted unless known to be harmless (the public widget `token`,
  `docking_*`, versions, locale, time zone), so the cable's `vu` and `wu` never show. Long
  strings and arrays are cut short.
- Piper doesn't run in an iframe, so the inspector only works on the page itself.

## Query parameters

| Parameter | Values | What it does |
| --- | --- | --- |
| `env` | `local`, `qa`, `642` | Local team 1, QA team 3 or QA team 642. |
| `install` | `snippet` (default), `head`, `head-token`, `recommended` | How Piper is installed (below). |
| `docking_<option>` | for example `docking_showSkeleton=0` | Passed through to `qualified-head.js`. Adds a head script with `docking_autoInit=1` if there isn't one. |
| `sync` | `1` | Loads `qualified.js` without `async` (the sync snippet). |
| `token`, `host` | | Override the environment's token or base URL for one load. |
| `piper` | `off` | Renders the page with no Piper. |

Installs:

- **`snippet`**: only the standard install snippet from Settings > Setup. The theme decides whether
  Piper pins, so this is the baseline for theme-level pinned mode.
- **`head`**: adds a blocking `qualified-head.js` with no options before the snippet.
- **`head-token`**: `qualified-head.js?token=...`, as the QAI-6672 POC install does to read saved
  settings.
- **`recommended`**: the pinned install we recommend to customers:
  `qualified-head.js?docking_autoInit=1&docking_defaultDocked=1&docking_showSkeleton=1&docking_dockUnderHeader=1`.
  It docks at parse, before Piper reads the theme, so don't use it to judge the theme toggle.

The **Test harness** panel in the footer shows what this load installed, links to the other
combinations, copies the exact install HTML, and has **Reset visitor and reload**. Piper remembers
whether a visitor left it open, closed or docked, so reset (or use a fresh incognito window)
between theme changes.

## Self-hosted install

[site/self-hosted.html](http://localhost:4600/self-hosted.html) is the home page with Piper
installed **self-hosted**: the head script, CSS and widget JS load from this site's
`site/qualified/` folder, using the install tags from the package README word for word. It's for
QAI-6672's saved pinned messenger settings, so it uses a local package exported from the
`fireball-qai-6672` worktree. The package and the page are both generated and git-ignored.

```sh
npm run self-hosted -- --export   # export a fresh package from fireball, copy it in, build the page
npm run self-hosted               # re-copy the last export and rebuild the page
FIREBALL=~/_Server/qualified/<worktree> npm run self-hosted -- --export
```

- The package README carries team 1's saved settings **as of the export**, so run `--export`
  after every save in Settings. A page built from an old export keeps the old early layout.
- The export bundles fireball's widget-stable build. After widget code changes, rebuild it in
  `fireball-qai-6672/services` with `mise run build:js:stable`, then export.
- The footer panel shows which settings, export time and widget build the page was built from.
- It also builds the other self-hosted pages from the same export (see the table under Test-page menu):
  - `self-hosted-no-init.html`: the local head script without the inline `docking.init` /
    `sentinel.init` block. Settings arrive only with the runtime configuration, so docking
    happens after first paint.
  - `self-hosted-token-head.html`: the self-hosted widget with the head from
    `docking.js?token=` on fireball (set `QUALIFIED_HOST` for another host). The server embeds the
    current saved settings, so there's no copied init to keep in sync.
  - `self-hosted-params.html`: the local head script with the README init's options as
    `docking_*` query parameters (plus `sentinel_autoInit=1`) instead of the inline block.
- Running `mise run build:js:stable` in fireball removes the dev server's build manifests.
  Restart that worktree's `dev:rsbuild` afterwards, or hosted `docking.js` returns 500.
- The widget still talks to local fireball (34214) for its configuration and WebSockets. Only
  the asset files are self-hosted.

The manual checklist is in
`~/_Server/qualified/.cursor/projects/pinned-onboarding-rendering/QAI-6672-self-hosted-validations.md`.

## Comparing the two QA Themes

1. Open `https://<you>.github.io/happy-little-pasture/?env=642&install=head-token&q_state=false`.
2. Select **QA** to load team 3 on the same page. Select **642** to switch back.
3. With the flag on and both teams set to Pinned + Opened, compare **Pin beneath my header**
   on team 3 against full-height docking on 642. The switch does not set the flag or change either Theme.

Both pages are the same HTML, so any layout difference comes from Piper and its settings.

## Components page

[site/components.html](site/components.html) (`http://localhost:4600/components.html`; the old
`booker.html` redirects there) shows the PiperX
full-screen meeting booker (`LightboxExperience` → `MeetingTimeSelector`) side by side at
several widths. It needs no rep, routing, calendar, or Piper install, so you can check its layout,
focus, and CSS in seconds instead of going through a live booking. Each frame is its own
viewport, so the app's `(max-width: 767px)` mobile queries apply. Click **open** on a frame
to inspect it in DevTools.

The top toggle switches between **Before (QAI-6749)** and **After** (the default):

- **Before:** the frozen original mobile layout, with four time columns and arrows on either
  side of the day strip. `site/booker/before.css` restores wrapping, fixed 36px pills and the
  original padding, reproducing the label overflow even when the underlying CSS has the fix.
- **After:** the compact mobile layout with three columns and arrows beside the month title.
  `site/booker/after.css` applies the shipped `SlotButton` rules: `white-space: nowrap`,
  `min-height: 36px`, and 4px inline padding. Desktop keeps its four-column layout.

Both CSS files import the captured Fireball Panda stylesheet (`site/booker/panda.css`). The
explicit pill rules keep the comparison reliable when a local checkout is behind production.
The layout comes from real component captures, rather than simulated grid styles. The frozen
`scripts/booker/dump/before-mobile.html` is preserved across refreshes; `fixed.html` captures the
compact selector. Use `?version=before` or `?version=after` to link directly to either version.

Width and brand colour controls remain available.

The frame loads Inter from Google Fonts, the font the messenger uses. That makes it the one page
on this site with a third-party request besides Qualified.

Time selection works (the frame swaps the app's selected and unselected class lists). Nothing
else is interactive, because there's no Preact behind the markup.

### Refresh it from fireball

The capture is committed, and `frame.html` records the fireball commit it came from. After
fireball changes (or to try an edit you've made there), re-capture:

```sh
npm run booker:refresh                          # ~/_Server/qualified/fireball
FIREBALL=~/_Server/qualified/<worktree> npm run booker:refresh
npm run booker:build                            # rebuild from the committed capture only
```

`booker:refresh` copies [scripts/booker/zz_booker_static_dump.test.tsx](scripts/booker/zz_booker_static_dump.test.tsx)
into fireball's `multimodal_v2/components/meetings/`, runs it with `mise run test:js`, removes it
again (even on failure), and runs [scripts/build-booker.mjs](scripts/build-booker.mjs). The test
stubs `src/validation`, an `.erb` module that would otherwise boot Rails. The Before layout stays frozen; After uses the captured compact selector.

## Multimodal page

[site/multimodal.html](site/multimodal.html) (`http://localhost:4600/multimodal.html`) shows the
PiperX messenger (`Main`) in text mode as markup only, with no Piper running. It's for checking
QAI-6788's header CSS hooks (`--q-toolbar-background`, `--q-toolbar-text-color`,
`--q-toolbar-secondary-text-color`, `--q-toolbar-button-hover-background`; see "Host-page CSS
hooks" in fireball's `multimodal_v2/DEVELOPMENT.md`) without a running app.

- **States:** Sidebar, Docked, Collapsed right, Collapsed right with the preview card showing,
  and Mobile (Sidebar with `isMobile` on). Sidebar and Collapsed right also come with no job title
  and with no name or job title: neither is required in Settings, and a cleared one stays blank,
  so the header can be the name line only, or only the avatar. The mobile layout comes from the
  app's `isMobile` signal at capture time, not the frame width.
- **Hooks:** a text field per variable (blank means unset, any CSS colour works) with a colour
  picker, plus **Classic header** and **Unset all** presets. The frame sets them on the host
  with `style.setProperty`. The page URL keeps the state and hooks, so a comparison can be linked.
- **Frame:** [site/multimodal/frame.html](site/multimodal/frame.html) puts the markup in a real open
  shadow root (declarative shadow DOM) on `#qualified-multimodal-host`, with production's inline
  host style, so `:host` rules, inherited custom properties and `::part()` behave as in
  production. One difference: there's no focus gate, so the host has no `tabindex="-1"` and Tab
  reaches the controls directly. The frame takes `?state=` and the hook names without `--q-`
  (for example `?toolbar-background=%231f5fa0`).
- Like the booker frame, it loads Inter from Google Fonts. Nothing is interactive beyond focus
  and hover.
- Frames default to 375 and 768px. Collapsed right floats its card in the frame's corner, so use a
  wide frame (768) to see it clear of the edges.

### Refresh it from fireball

```sh
FIREBALL=~/_Server/qualified/fireball-qai-6788 npm run multimodal:refresh   # the hooks branch
npm run multimodal:refresh                      # ~/_Server/qualified/fireball
npm run multimodal:build                        # rebuild from the committed capture only
```

`multimodal:refresh` copies
[scripts/multimodal/zz_multimodal_static_dump.test.tsx](scripts/multimodal/zz_multimodal_static_dump.test.tsx)
into fireball's `multimodal_v2/components/app/`, runs it with `mise run test:js`, removes it
again (even on failure), and runs [scripts/build-multimodal.mjs](scripts/build-multimodal.mjs).
The stylesheet doesn't come from the test: Jest's Panda transformer rewrites it for jsdom
(`:host` to `html`, `@layer` to `@media all`, `:where()` unwrapped), which breaks it in a
shadow root. The script runs `panda cssgen` in the same checkout instead, writing into the dump.
`frame.html` records the fireball commit, with `+uncommitted` when `multimodal_v2` had edits.

## Form fields page

[site/form-fields.html](site/form-fields.html) (`http://localhost:4600/form-fields.html`) shows the
PiperX field request (`FieldRequest`), the field the messenger shows when the agent asks for a
value, as markup only, with no Piper running.

- **Field states:** name (empty, full name required), email (empty, valid, invalid, business
  domain required, submit failed), company, phone (invalid), number, short answer with the
  admin's placeholder, long answer, picklist (default, stacked, stacked full width),
  multi-picklist (nothing picked, two picked) and checkbox (unchecked, checked). A single
  picklist has no picked state: a chip click submits at once.
- **Display modes:** Sidebar (labelled "same as docked") and Collapsed right. Docked isn't
  captured: its field styles match Sidebar's, except that Sidebar adds `marginInline: $xl` to
  the field request container. In Sidebar and Docked, picklists are anchored in the chat timeline under the agent's question (`input.isAnchored`), so those
  captures render `FieldRequestRenderer`, are labelled "(in the timeline)", and get the
  timeline's 24px inset. Collapsed right shows the question above the field.
- **Themes:** Piper colours the fields with the team's theme, set as `--q-*` properties on the
  host. The dump runs fireball's own `applyThemeCssVars` for the new-team default
  (`Team::Themes`: `#437D88`, outline rectangle buttons), Solid and Shade, and the frame sets
  those on each host. **No theme** shows the stylesheet's fallbacks, which production renders
  until a theme arrives.
- **Frame:** [site/form-fields/frame.html](site/form-fields/frame.html) shows every state for one
  mode and theme, each in its own open shadow root with the widget's stylesheet. It takes
  `?mode=`, `?theme=` and `?field=` (one state id or several, comma-separated). It inserts the
  markup once the stylesheet has loaded, as in production; inserted first, the multi-picklist's
  `transition: all` animates from browser defaults.
- The dump changes the capture in two ways: `value`, `checked` and textarea contents are copied
  from properties into the markup (Preact sets them as properties, which `innerHTML` drops), and
  the build drops `autofocus`. The message is marked read so the timeline doesn't type the
  question out.

### Refresh it from fireball

```sh
npm run form-fields:refresh                      # ~/_Server/qualified/fireball-master
FIREBALL=~/_Server/qualified/fireball-qai-1234 npm run form-fields:refresh   # a branch
npm run form-fields:build                        # rebuild from the committed capture only
```

`form-fields:refresh` defaults to the `fireball-master` worktree, so the page shows master. Only
Jest and `panda cssgen` run there: no stack and no database. It copies
[scripts/form-fields/zz_form_fields_static_dump.test.tsx](scripts/form-fields/zz_form_fields_static_dump.test.tsx)
into fireball's `multimodal_v2/components/field_request/`, runs it with `mise run test:js`,
removes it again (even on failure), and runs
[scripts/build-form-fields.mjs](scripts/build-form-fields.mjs). The stylesheet comes from
`panda cssgen`, for the same reason as the Multimodal page. The test stubs `src/validation` with
just enough rules to reach each email error.

## Theme control on the component pages

The Theme options appear only where the team's theme changes something: each page's script lists the
states it doesn't visibly change (`UNTHEMED`), and for those the options are disabled with a note.
Messages has no Theme control (nothing in it uses the theme). The lists were measured by rendering
every state with and without the theme and ruling out animation and sub-pixel text noise; recheck
them with `tools/theme-diff.sh` in the project folder after a re-capture.

## Component library page

[site/library.html](site/library.html) (`http://localhost:4600/library.html`, **All components** at the
top of the Components menu) lists every component page as a card, in the brand refresh's style:
the primary blue gradients for the hero and the cards, the accent colours only in the icons. Each
card has a live preview of one state: the page's own frame at 375 by 440px, scaled to the card's
width, with no pointer events and out of the tab order. The card's "View page" link covers the
whole card.

The cards come from `PAGES` in the page's script (title, line, page, preview frame URL, icon,
accent). **Add a card there for each new component page.**

## Messages page

[site/messages.html](site/messages.html) (`http://localhost:4600/messages.html`) shows the PiperX
chat timeline as markup only, with no Piper running. Each state is a different conversation in the
whole messenger (`Main`, text mode), so the timeline keeps its real spacing, header and composer.

- **Conversations:** a short exchange; rich text (paragraphs, bold, bulleted and numbered lists,
  an internal and an external link); a table; long and unbroken text (a long visitor message, a
  bare URL and a word with no spaces); a sales rep joining (the header switches to the rep and
  the timeline shows the joined line); reps offline (the composer gives way to the offline
  notice); and Piper thinking, both in its first second (dot only) and after it, when
  `ThinkingAnimation` shows its label. Agent text is HTML, as the server sends it after rendering
  the markdown.
- **Layouts:** Sidebar and Mobile. Mobile comes from the app's `isMobile` signal at capture time,
  not the frame width.
- **Themes:** the new-team default (outline), Solid, and none, set on the host as on the Form
  fields page.
- **Frame:** [site/messages/frame.html](site/messages/frame.html) uses the Multimodal frame's
  host: an open shadow root on `#qualified-multimodal-host` with production's inline style. It
  takes `?state=`, `?layout=` and `?theme=`, and inserts the markup once the stylesheet has
  loaded. The avatars are the local team portraits.
- Agent messages are marked read, so `RichText` shows them whole instead of fading them in. The
  joined line's "Today, &lt;time&gt;" is text from the capture day.

### Refresh it from fireball

```sh
npm run messages:refresh                      # ~/_Server/qualified/fireball-master
FIREBALL=~/_Server/qualified/fireball-qai-1234 npm run messages:refresh   # a branch
npm run messages:build                        # rebuild from the committed capture only
```

Like `form-fields:refresh`, it defaults to the `fireball-master` worktree and only runs Jest and
`panda cssgen` there. It copies
[scripts/messages/zz_messages_static_dump.test.tsx](scripts/messages/zz_messages_static_dump.test.tsx)
into fireball's `multimodal_v2/components/app/`, runs it, removes it again (even on failure), and
runs [scripts/build-messages.mjs](scripts/build-messages.mjs).

## Cards page

[site/cards.html](site/cards.html) (`http://localhost:4600/cards.html`) shows the cards Piper puts
in the chat timeline when it shares an offer (`SharedOfferRenderer`: image, headline and short
URL) or a page (`ShareContentRenderer`: preview image and title). Both are `LinkPreviewCard`
underneath. It's built like the Messages page: each state is a conversation in the whole
messenger, with the same Sidebar and Mobile layouts and themes. The headline uses the theme's
primary colour.

- **States:** an offer with text and an image, the card alone, no image, a long headline and URL;
  shared content with a preview, with a long title, and with no preview.
- **Known bug, shown as is:** shared content titles are meant to be one line
  (`lineClamp: 1`), and the collapsed preview's offer text three. The messenger's Panda config
  ejects the presets (`eject: true`), so `lineClamp` isn't expanded to `-webkit-line-clamp`, and
  production's CSS has a bare `line-clamp`, which browsers ignore. The long title shows in full.
- Messages are marked read: an unread offer's card stays hidden until its text has animated in.
- The offer and preview images are the site's own art; the dump lists the placeholder URLs it
  used (`assets` in `states.json`) and the build swaps them in.

```sh
npm run cards:refresh                      # ~/_Server/qualified/fireball-master
npm run cards:build                        # rebuild from the committed capture only
```

[scripts/build-messages.mjs](scripts/build-messages.mjs) builds the messenger pages: Messages
with no argument, or `cards`, `presented`, `calendar`, `composer`, `cold-start`, `survey` or
`preview`. Add `?still=1` to a messenger frame's URL to turn off its animations and transitions
(for measuring and screenshots). Every messenger
frame pins its timeline to the newest message after inserting the capture, as `AutoScroll` does,
since scroll position isn't in the captured markup.

## Presented content page

[site/presented.html](site/presented.html) (`http://localhost:4600/presented.html`) shows what Piper
puts in the timeline when it presents something: the deck card (`PresentDeckRenderer`), the video
section card (`PresentVideoRenderer`) and the slide thumbnail (`PresentContentRenderer`). It's
built like the Messages and Cards pages, with the same layouts and themes.

- **Deck states:** never opened (stacked sheets, slide count, Start presentation); one slide;
  presented with a call still possible (Continue presentation); read partway (Resume, progress
  bar); watched (Watch again, Watched); the Email button; emailed (Sent to, Resend). The reading
  states use a real `DecksStore`: the dump opens the deck, steps through it and closes it, as the
  deck tests do, then clears the overlay's message id, which `clearArtifact` leaves set in the
  mock and which would otherwise keep the whole messenger in the viewer's layout.
- **Video section:** only shown where a call is possible, so it's captured in voice mode before a
  call. Its thumbnail is a canvas Piper paints from a video frame at runtime, blank in a capture;
  the frame paints the hero art on it as a stand-in and marks the canvas
  `data-pasture-stand-in` (`canvasStandIn` in `states.json`).
- The slide images are the site's own art, which isn't 16:9, and the deck card's width follows
  the slide, so widths vary between states.

```sh
npm run presented:refresh                      # ~/_Server/qualified/fireball-master
npm run presented:build                        # rebuild from the committed capture only
```

## Calendar page

[site/calendar.html](site/calendar.html) (`http://localhost:4600/calendar.html`) shows the meeting
booker's entries in the chat timeline, built like the other timeline pages: the "Continue
booking" card (`CalendarEventOfferRenderer` and `MeetingBookerEntry`), the cancelled offer (a rep
joined a scripted conversation), and the booked meeting (`CalendarEventPickRenderer` and
`MeetingDetailsCard`) with and without a named rep, and for a visitor in Tokyo. A fresh offer opens
the booker in the overlay instead, which the Meeting booker page (`components.html`) covers;
booked and superseded offers render nothing, so they aren't captured.

```sh
npm run calendar:refresh                      # ~/_Server/qualified/fireball-master
npm run calendar:build                        # rebuild from the committed capture only
```

## Composer page

[site/composer.html](site/composer.html) (`http://localhost:4600/composer.html`) shows where the
visitor types: `ChatComposer`, `ChatInputForm` and `ComposerErrorBanner`, in the whole messenger,
in Sidebar, Mobile and Collapsed right, with four themes (the other pages' three plus Shade).

- **States:** empty with the agent's-name placeholder and with the admin's; typed, one line and
  several; over the 2,000-character limit; a failed send; the email ask and a rejected email reply;
  strategy CTA buttons; voice mode's Speak with button.
- **Typing:** the dump types into the real textarea (`input` and `change`), then copies the value
  into the markup. `TextArea` sizes itself to `scrollHeight` on input, which jsdom reports as 0,
  so the dump drops that height and the frame sizes marked textareas the same way (`autosize` in
  `states.json`).
- **Placeholder:** `useTextOverflow` picks the ideal placeholder only if it fits the textarea, which
  jsdom can't measure, so the dump stands in for it, captures the ideal text and records the
  fallback; the frame repeats the hook's `measureText` check once the fonts have loaded and swaps
  in the fallback where it doesn't fit (`placeholderFallback` in `states.json`).

```sh
npm run composer:refresh                      # ~/_Server/qualified/fireball-master
npm run composer:build                        # rebuild from the committed capture only
```

## Cold start questions page

[site/cold-start.html](site/cold-start.html) (`http://localhost:4600/cold-start.html`) shows
`ColdStartQuestions`, the "Ask me things like:" suggestions `ChatComposer` shows above the
composer until the visitor has sent more than three messages (and not when collapsed), in the
whole messenger, in Sidebar and Mobile, with three themes.

- **States:** fresh (the first three), the admin's limit raised to five, long questions, after a
  pick (the next unused question takes its place), three picked (the last two), and with strategy
  CTA buttons.
- **State setup:** the component keeps what's shown, used and dismissed in module-level signals
  and in `localStorage` (`multimodal.cold_start_state.v1`). The dump calls the exported
  `resetColdStartState()` and clears storage before each capture, and builds the "after a pick"
  states by saving the state the component would have saved, which it reads on mount, as for a
  returning visitor. The picks are in the timeline too.

```sh
npm run cold-start:refresh                      # ~/_Server/qualified/fireball-master
npm run cold-start:build                        # rebuild from the committed capture only
```

## Post-call survey page

[site/survey.html](site/survey.html) (`http://localhost:4600/survey.html`) shows `PostCallSurvey`,
what the voice stage shows once a call ends: the "How was the call?" pill (thumbs up, thumbs down,
close) and, after a thumbs down, the "What went wrong?" form. In the whole messenger in voice
mode, Sidebar and Mobile, with three themes.

- **States:** the pill; thumbs up picked; thumbs down picked; the form empty, typed, with Submit
  picked and with Dismiss picked. A pick holds for 300ms before it acts (`post_call_survey_store`),
  so the picked states are that moment.
- **Setup:** the survey's store is loaded with `postCallSurveyStore.load()` and shown, as the end
  of a call does (`AiConversationStore`); a store assigned by hand is replaced by a load already
  under way. The voice stage (`MultiModalComponent`) renders nothing until the agent's preview
  video is known, so the dump sets `UIStore`'s private `previewVideoSrc` as its initial state
  would.
- **Not shown:** video mode, where the survey overlays the bottom of the agent's video tile. A
  capture's `<video>` has no frames, so the tile collapses and the pill lands on the header; it
  needs a stand-in for the video.

```sh
npm run survey:refresh                      # ~/_Server/qualified/fireball-master
npm run survey:build                        # rebuild from the committed capture only
```

## Preview bubble page

[site/preview.html](site/preview.html) (`http://localhost:4600/preview.html`) shows
`TimelinePreview` and `PreviewMessageRenderer`, the message Piper shows beside the collapsed
messenger or the launcher, in the whole messenger collapsed right, collapsed center and closed.

- **States:** the pounce (an unread `auto_respond` agent message from before the visitor engaged)
  as a short and a long message, a shared offer, an offer with a long headline, and a field
  request's question; Piper typing; a rep's unread follow-up (a text message with a `userId` and
  `isAp: false`, after the pounce); and voice mode, where collapsed center shows the orb.
- **QAI-6807 shows here too:** the offer headline is meant to stop at three lines with an ellipsis
  (`lineClamp: 3`); the clamp doesn't apply, so the card's fixed height cuts it mid-line.
- **Theme:** only the closed launcher and the collapsed-center voice orb use it, so the page's
  `UNTHEMED` list is by `<layout>--<state>`. Measured with `?still=1`: the preview's entrance
  animations otherwise make renders differ.
- Frames are 560px tall: the preview and launcher sit at the bottom of the viewport.

```sh
npm run preview:refresh                      # ~/_Server/qualified/fireball-master
npm run preview:build                        # rebuild from the committed capture only
```

## Team portraits

The six team cards use `site/img/team/1.png` to `6.png`, cut from the character sheet in
[art/character-sheet.png](art/character-sheet.png): left to right, top row first. The sheet
lives outside `site/`, so it isn't published. To re-cut them:

```sh
npm run team                          # uses art/character-sheet.png
npm run team -- path/to/new-sheet.png
```

This uses `sips`, which ships with macOS. The characters sit off-centre and close together, so
the script cuts each one to its own measured horizontal range (`TEAM_X_RANGES`), trims the top
where a shadow from the row above crosses the row line (`TEAM_TOP_TRIMS`), pads back to a square
in the sheet's cream (`TEAM_PAD_COLOR`), and resizes to 480px (`TEAM_PORTRAIT_SIZE`). A new
sheet with a different layout needs new ranges.

## Llama art

`site/img/*.svg` comes from [scripts/build-llamas.mjs](scripts/build-llamas.mjs): one llama, a
handful of props (palette, brush, easel, happy little cloud, laptop, sign) and a glowing
backdrop. Edit it and run `npm run llamas`. The SVGs are committed, so the site has no build step.

## Notes

- The page uses system fonts, fixed image sizes and no third-party requests besides Qualified, so
  layout shifts you see come from Piper.
- The first `<header>` is the sticky site header, so `dockUnderHeader` has a real header to track.
  Content sits in `<main>` and `<footer>`.
- `js/piper-loader.js` writes the install with `document.write`, so it's parser-inserted in
  `<head>` exactly like a pasted snippet. Chrome may log a warning about that; it's expected.
