// Layer 3, shell. The browser tab's icon: oculus's own icon (assets/favicon.svg, which the page
// hands in as its address and its SVG text, since no module under lib reads the assets), with the
// count of Claude sessions waiting on the reader (state/sessions/terminal/session/heading.svelte.ts
// `count`) in a small circle at its lower right, `9+` above nine. The circle, its ring and the
// count's text take the theme's tokens (themes/tokens.css `--accent`, `--bg` and the derived
// `--on-accent`), which Workbench.svelte reads off the page as the theme stands, so the badge
// follows a light or a dark theme. The badge is drawn by hand into the icon's own SVG text, since
// an SVG shown as an icon loads nothing from outside itself; with no session waiting, or a token
// that holds no colour an SVG attribute can carry, the icon is the plain file and the title alone
// carries the count. Workbench.svelte points the page's icon link (routes/+layout.svelte) at it.

/** Oculus's own icon: the address of its file and its SVG text. */
export type TabIconFile = { file: string; text: string };

/** The badge's colours as the theme's tokens give them: the circle, its ring and the count. */
export type BadgeColours = { fill: string; ring: string; text: string };

/** The most a badge shows as a number; above it, `9+`. */
const MOST_SHOWN = 9;

/** The words of a badge: the count, or `9+` above nine. */
function badgeWords(count: number): string {
    return count > MOST_SHOWN ? `${MOST_SHOWN}+` : String(count);
}

/** A colour as it may stand in an SVG attribute (a hex, rgb() or hsl() value), else null. */
function safeColour(colour: string): string | null {
    const value = colour.trim();
    return /^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([0-9.,%\s/]+\))$/i.test(value) ? value : null;
}

/**
 * The address of the tab's icon for a count: the icon file for none, else a `data:` address of the
 * icon's SVG with the badge drawn over its lower right corner in `colours`.
 */
export function tabIcon(icon: TabIconFile, count: number, colours: BadgeColours): string {
    const fill = safeColour(colours.fill);
    const ring = safeColour(colours.ring);
    const text = safeColour(colours.text);
    if (count <= 0 || fill === null || ring === null || text === null) return icon.file;
    const words = badgeWords(count);
    const size = words.length > 1 ? 300 : 260;
    const badge =
        `<circle cx="${1024 - size}" cy="${1024 - size}" r="${size}" fill="${fill}" ` +
        `stroke="${ring}" stroke-width="28"/>` +
        `<text x="${1024 - size}" y="${1024 - size}" fill="${text}" font-family="Arial,sans-serif" ` +
        `font-weight="700" font-size="${words.length > 1 ? 300 : 360}" text-anchor="middle" ` +
        `dominant-baseline="central">${words}</text>`;
    const drawn = icon.text.replace('</svg>', `${badge}</svg>`);
    return `data:image/svg+xml,${encodeURIComponent(drawn)}`;
}
