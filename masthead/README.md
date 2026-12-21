# Masthead: text → magazine

Paste the wall of text a chatbot gave you. Masthead reads it, works out what
kind of answer it is (a trip plan, a recipe, a comparison, a poem, a how-to…)
and lays it out as a magazine spread, with a real headline, a dek, pull quotes,
display type and pictures around the text.

![The Masthead studio](docs/studio.jpg)

It runs entirely in the browser. With no setup at all it lays out text with an
offline editor (heuristics, no AI). If you add your own Anthropic API key, Claude
can act as the editor too: it writes the headline, dek and pull quotes, and
picks which photos to search for. It never adds facts.

## Sixteen layouts, one per kind of answer

| | | |
| --- | --- | --- |
| ![Field Guide](docs/kyoto.jpg) **Field Guide**: travel and itineraries | ![Test Kitchen](docs/shakshuka.jpg) **Test Kitchen**: recipes | ![Head to Head](docs/react-vs-svelte.jpg) **Head to Head**: X vs Y |
| ![The Hit List](docs/books.jpg) **The Hit List**: recommendations | ![Q&A](docs/sourdough-faq.jpg) **Q&A**: FAQs | ![Chronicle](docs/internet-history.jpg) **Chronicle**: history and timelines |
| ![Source](docs/git-rebase.jpg) **Source**: code answers | ![The Dispatch](docs/remote-work.jpg) **The Dispatch**: research and reports | ![Dear Reader](docs/burnout.jpg) **Dear Reader**: advice |
| ![The Planner](docs/5k-plan.jpg) **The Planner**: plans and schedules | ![The Feature](docs/octopus.jpg) **The Feature**: explainers and essays | ![Riso Zine](docs/poem.jpg) **Riso Zine**: poems and stories |
| ![Cover Story](docs/ada.jpg) **Cover Story**: profiles | ![Poster](docs/short.jpg) **Poster**: short answers | Also **The Manual** (Swiss step-by-step) and **Folio** (red grid with big numbers) |

**Auto** picks the layout from the content, and the strip at the top shows the
best other fits first. You can put any text in any layout, and you can edit the
headline, dek and kicker by hand.

The kinds it detects are essay, explainer, how-to, recipe, travel, comparison,
list, Q&A, code, timeline, report, advice, plan, profile, creative and short.

## Video summaries on a phone

Summaries of videos (the kind an assistant writes under a video, with
timestamps like `(1:29-2:27)`) get their own treatment. Masthead finds the
chapters and their timecodes, works out what kind of video it is (interview,
talk show, performance, lessons, explainer, film breakdown, house tour or
profile), writes a headline from the lead sentence, and turns every timestamp
into a chip you can tap.

![Five of the twenty summaries in phone mock-ups](docs/phones-1.jpg)

**Phone preview** (top bar, or `#phones`) shows 20 real summaries in phone
mock-ups sized to a real "ask about this video" sheet. The video takes the top
third, and the summary gets about 390×375 points of reading room. Sixteen
layouts are made for that space. Because the video is already the picture, they
rely on type, colour and a chapter bar instead of photos.

Auto narrows the choice by the kind of video, then rotates: four interviews come
out as Conversation, Velvet, Cover and Latitude rather than four copies of one
page. When a layout comes round again it switches to a second colourway.

| Kind of video | Layouts Auto rotates through |
| --- | --- |
| Explainers, reviews | Rundown, Contents, Folio, Numerals |
| Interviews | Conversation, Velvet, Cover, Latitude |
| Talk shows, junkets | Late Night, Riso Zine, Contents, Cover |
| Advice, how-tos | Lessons, Planner, Latitude, Numerals |
| Performances | Setlist (pulls out the track list), Riso Zine, Velvet |
| Film breakdowns | Scene Study, Folio, Contents |
| House tours | House Tour, Folio, Latitude |
| Profiles | Spotlight, Cover, Velvet |

You can also pick any one layout for all twenty.

Each phone has a **Plain** switch to compare the layout with the answer as it
reads today. Tapping a time moves the playhead and lights up that chapter. You
can paste your own summary under "Try your own summary". The layouts live in
`src/pane/`.

## Run it

You need Node 20.19+ or 22.12+.

```bash
cd masthead
npm install
npm run dev
```

Open the URL Vite prints, pick an example from **Samples**, or paste your own
text.

## Publish it

```bash
npm run build
```

`dist/` is a plain static site with relative paths, so you can put it on any
static host (GitHub Pages, Netlify, Cloudflare Pages, S3, or a folder on your
own server). There's no server code and nothing to configure.

To build a demo that makes no network calls (no photo search, Claude, share links
or print, and generated art in place of photos), for hosts that block outside
requests:

```bash
VITE_DEMO=1 npx vite build --outDir dist-demo
```

## Features

- **Paste markdown or plain text.** Masthead strips chatbot filler ("Great
  question!", "Hope this helps!"), finds sections, steps, ingredients, Q&A
  pairs, dates, tables, code, key numbers and quotable lines.
- **Pictures** come from Openverse and Wikimedia Commons (free, no key), or
  from Unsplash if you add an Unsplash access key in Settings. Hover over any
  picture to shuffle it (↻) or upload your own (⇪). If you prefer no photos,
  or a search finds nothing, Masthead draws generated poster art in the
  template's colours. Each template gives its photos a print treatment
  (duotone, riso, halftone, black-and-white…).
- **Share link** packs the whole spread into the URL (compressed, nothing is
  uploaded). Pictures you uploaded yourself are left out of the link.
- **Print / PDF** prints the spread on its own, with the studio hidden.
- **Reader view** hides the editor.
- **Drafts** autosave in your browser.
- **Responsive.** Every layout reflows for phones.

## Editing with Claude (optional)

Open Settings (⚙), paste an Anthropic API key and choose a model. Then
**✦ Edit with Claude** sends your text to Claude, which returns a cleaned-up
version with a headline, dek, pull quotes, key stats and picture searches.
Masthead lays that out with the same templates. **Use offline layout** goes
back to the heuristic version.

The key is kept in your browser's localStorage and sent only to
`api.anthropic.com`, straight from the browser. That's fine for running it
yourself. If you host Masthead for other people, each visitor uses their own
key. Don't build your own key into the bundle.

## Picture licensing

Openverse and Wikimedia images are under Creative Commons or public-domain
licences, and Unsplash images are under the Unsplash licence. Masthead shows a
credit line for each photo. If you publish a spread, check that photo's
licence terms.

## Adding a template

1. Create `src/templates/t/mytemplate.tsx` and `mytemplate.css`. The component
   receives `{ doc }`, an `EditorialDoc` (see `src/engine/types.ts`).
2. Wrap it in `<div className="mag t-mytemplate">` and scope every CSS rule
   under `.t-mytemplate`. Size things in `cqi` (1% of the page width) so the
   layout scales, and add an `@container (max-width: 760px)` block for phones.
3. Use the helpers in `src/templates/kit.tsx`:
   - `Pic` shows a picture with a treatment.
   - `Prose` renders sections, with optional drop cap and pull quotes.
   - `fs()` sizes a headline by its length.
   - `PullQuote` renders a pull quote.
4. Register it in `src/templates/index.ts`. Its `bestFor` list tells Auto
   which kinds it suits, best first.

## Project layout

```
src/engine/analyze.ts    text → EditorialDoc (offline heuristics)
src/engine/ai.ts         optional Claude editing pass (structured output)
src/engine/images.ts     picture search + generated art
src/engine/sanitize.ts   allow-list HTML sanitizer for inline markup
src/templates/           the 16 layouts and their shared kit
src/ui/                  settings, storage, share links
src/samples.ts           example chatbot replies, one per kind
```
