// Layer 1, data. The palette rule behind the hue and colour controls: the hues the `palette:` map
// of the merged config names, the hex of each, and the class of a hex; and the colour classes the
// slides of the projects' decks carry. The page and the server both read them through here, so they
// agree on which there are.

import { isMap } from '../../../helpers/guards.ts';

/**
 * The hue a palette class names: the class with its `c-` taken off, unless it is a shade (`-s`,
 * `-bg`, `-t`) or not a `c-` class at all (`muted` has no colour token of its own).
 */
export function hueOfClass(name: string): string | undefined {
    if (!name.startsWith('c-')) return undefined;
    const hue = name.slice(2);
    return /-(s|bg|t)$/.test(hue) ? undefined : hue;
}

/** The palette map of the merged config, hex to class, as it is held. */
function paletteOf(config: Record<string, unknown>): [string, string][] {
    const palette = isMap(config.palette) ? config.palette : {};
    return Object.entries(palette).flatMap(([hex, name]) =>
        typeof name === 'string' ? [[hex.toLowerCase(), name] as [string, string]] : []
    );
}

/** The hue names of the palette, each once, in the order the palette first names them. */
export function hueNames(config: Record<string, unknown>): string[] {
    const names = new Set<string>();
    for (const [, name] of paletteOf(config)) {
        const hue = hueOfClass(name);
        if (hue !== undefined) names.add(hue);
    }
    return [...names];
}

/** The first hex the palette gives a hue, or nothing when the palette has no such hue. */
export function hueHex(config: Record<string, unknown>, hue: string): string | undefined {
    return paletteOf(config).find(([, name]) => hueOfClass(name) === hue)?.[0];
}

/**
 * The palette class of a hex, read in lower case, or nothing for a hex the palette does not hold.
 * The class may be a shade or `muted`; hueOfClass says whether it is a hue.
 */
export function classOfHex(config: Record<string, unknown>, hex: string): string | undefined {
    const lower = hex.toLowerCase();
    return paletteOf(config).find(([key]) => key === lower)?.[1];
}

/** The `tag.class` of every project slide the projects' decks hold, each once, in the order met. */
export function slideTagClasses(projects: { deckTags?: string[] }[]): string[] {
    return [...new Set(projects.flatMap((project) => project.deckTags ?? []))];
}
