// Inline HTML allow-list. Content can arrive from a share link someone else
// made, so everything rendered with dangerouslySetInnerHTML passes through here.

const ALLOWED = new Set([
  "B", "STRONG", "I", "EM", "CODE", "A", "BR", "S", "DEL", "SUP", "SUB", "MARK", "U", "SMALL",
]);

let parser: DOMParser | null = null;

function clean(node: Node, out: Document): Node | null {
  if (node.nodeType === Node.TEXT_NODE) return out.createTextNode(node.textContent ?? "");
  if (node.nodeType !== Node.ELEMENT_NODE) return null;
  const el = node as Element;
  const frag = out.createDocumentFragment();
  const kids = Array.from(el.childNodes)
    .map((c) => clean(c, out))
    .filter(Boolean) as Node[];
  if (!ALLOWED.has(el.tagName)) {
    kids.forEach((k) => frag.appendChild(k));
    return frag;
  }
  const copy = out.createElement(el.tagName.toLowerCase());
  if (el.tagName === "A") {
    const href = el.getAttribute("href") ?? "";
    if (/^(https?:|mailto:)/i.test(href)) {
      copy.setAttribute("href", href);
      copy.setAttribute("target", "_blank");
      copy.setAttribute("rel", "noopener noreferrer");
    }
  }
  kids.forEach((k) => copy.appendChild(k));
  return copy;
}

export function sanitizeInline(html: string): string {
  if (!html) return "";
  if (typeof DOMParser === "undefined") return escapeHtml(stripTags(html));
  parser ??= new DOMParser();
  const doc = parser.parseFromString(`<body>${html}</body>`, "text/html");
  const out = document.implementation.createHTMLDocument("");
  const wrap = out.createElement("div");
  Array.from(doc.body.childNodes).forEach((c) => {
    const n = clean(c, out);
    if (n) wrap.appendChild(n);
  });
  return wrap.innerHTML;
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export function stripTags(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}
