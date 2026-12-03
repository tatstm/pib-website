/**
 * Display-only typography for text that comes from frontmatter and site.yaml.
 * Markdown bodies already get curly quotes from the Markdown processor; titles, source labels,
 * summaries and the footer line do not, so they are passed through typo() where they are printed.
 * The content files themselves are never changed.
 */
const OPENS_AFTER = /[\s([{—–“‘-]/; // a quote that follows one of these is an opening quote

export function typo(text: string): string;
export function typo(text: string | undefined): string | undefined;
export function typo(text: string | undefined): string | undefined {
  if (!text || !/["']/.test(text)) return text;
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch !== '"' && ch !== "'") {
      out += ch;
      continue;
    }
    const prev = out[out.length - 1];
    const next = text[i + 1];
    const opening = prev === undefined || OPENS_AFTER.test(prev);
    if (ch === '"') out += opening ? '“' : '”';
    // An apostrophe before a digit is an abbreviated year ('27), never an opening quote.
    else out += opening && !(next && /\d/.test(next)) ? '‘' : '’';
  }
  return out;
}

/** Keeps a number range such as 3:20–3:50 on one line (browsers break after an en dash). */
export const keepRanges = (text: string) => text.replace(/(\d)–(\d)/g, '$1⁠–⁠$2');
