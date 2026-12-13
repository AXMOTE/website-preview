# AXMOTE website v0.3

## Contact
- New "Start a project" button in the header, plus Contact in the phone menu
- The contact page is new: a message form that opens the visitor's email app with the message filled in (nothing is sent or stored by the site), copy-email button, "what happens next" steps
- Each Solutions section links to the contact form with that service already selected (?topic=data, bi, chat, ai, marketing, vizdawn)
- Every footer and section email is now a clickable mailto link

## Look and feel
- Inter font is now self-hosted (assets/inter-latin.woff2), so the site looks the same on Windows, Mac and phones
- All unicode icons (◐ ☰ Ⅱ ⌄ ↗) replaced with SVG icons
- The fake "LIVE" and "01 / 05" labels are gone, and so is the numbering on cards and eyebrows
- Hero logo: bigger, cropped (assets/logo.png), slow glow, and a longer intro where the particles gather around it

## Vizdawn
- The demo now opens in 2D (grouped bars) and morphs into 3D when you press the 3D button
- Shown inside an app window with a legend, clearly marked "Concept / sample data"
- Early access buttons on the home, products and Vizdawn pages

## Copy and layout
- Clearer copy that says what AXMOTE builds and for whom
- New "How we work" steps (Talk, Plan, Build, Support)
- Phone: the menu has a dark backdrop and a full-width button, and the service cards are single-column rows
- Insights and Feedback moved to the footer

## Please check
- "Tools we work with" strip (index.html): Python, SQL, Apache Spark, Neo4j, Docker, Cloudflare. Change it to your real stack.
- "How we work" and "What happens next" wording: make sure it matches how you actually work with clients.
- Remove `noindex` and `robots.txt` Disallow when you launch.
