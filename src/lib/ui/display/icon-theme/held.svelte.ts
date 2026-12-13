// Layer 3, primitive. The file icon theme of an app that the page draws, when `file_icons` of
// config/defaults/appearance.yml names one. The app declares a VS Code icon theme file; the server
// reads it and answers it with the paths of its pictures and fonts turned into the addresses of the
// app's files (GET /api/app-icons), and this holds the theme read, puts the theme's `@font-face`
// rules in the document, and answers the icon a file or a folder gets, whether the theme asks for
// no folder arrows and whether it draws an open folder with an icon of its own. With no theme
// held, and until the colour theme drawn has said whether it is dark, every icon answer is null and
// every other answer false, and FileIcon draws Seti as it does for `file_icons: seti`.
//
// The theme is held once for the page, as the app colour theme's rules are (ui/theme/app-rules.ts):
// every file icon of the page asks it, and it is a rune so that an icon is drawn again when the
// theme loads or the colour theme changes between light and dark.

import { languageOf, type LanguageMap } from '$lib/data/helpers/files/languages';
import {
    hasOpenFolderIcon,
    readIconTheme,
    themedFileIcon,
    themedFolderIcon,
    type IconFace,
    type IconTheme
} from './theme';

/** The id of the style element that holds the theme's fonts. */
const STYLE_ID = 'oculus-icon-fonts';

/**
 * The theme in force, whether the colour theme drawn is dark (null until the first theme is
 * drawn), and the language each file name has, which the theme's `languageIds` rules are looked
 * up by.
 */
const held: { theme: IconTheme | null; dark: boolean | null; languages: LanguageMap } = $state({
    theme: null,
    dark: null,
    languages: new Map()
});

/** What the style element needs of the document. */
export type IconDocument = {
    head: { append: (node: HTMLStyleElement) => void };
    getElementById: (id: string) => { textContent: string | null; remove: () => void } | null;
    createElement: (tag: 'style') => HTMLStyleElement;
};

/** Load the icon theme saved under `choice`, read, or null when the server does not serve it. */
export async function loadIconTheme(
    choice: string,
    get: typeof fetch = (...args) => fetch(...args)
): Promise<IconTheme | null> {
    try {
        const response = await get(`/api/app-icons?choice=${encodeURIComponent(choice)}`);
        const body = (await response.json()) as { ok?: unknown; theme?: unknown };
        return body.ok === true ? readIconTheme(body.theme) : null;
    } catch {
        return null;
    }
}

/** Put the theme's fonts in the document and hold the theme, or take both away with null. */
export function holdIconTheme(document: IconDocument, theme: IconTheme | null): void {
    held.theme = theme;
    const present = document.getElementById(STYLE_ID);
    if (theme === null || theme.fontCss === '') {
        present?.remove();
        return;
    }
    if (present !== null) {
        present.textContent = theme.fontCss;
        return;
    }
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = theme.fontCss;
    document.head.append(style);
}

/** Say whether the colour theme drawn is dark, which decides the icons' `light` tables. */
export function setIconsDark(dark: boolean): void {
    held.dark = dark;
}

/** Hold the language each file name has, as the configuration's `languages` key gives it. */
export function setIconLanguages(languages: LanguageMap): void {
    held.languages = languages;
}

/**
 * Whether an app's icon theme is in force, held and with the colour theme's darkness known, so a
 * file the theme names no icon for draws none.
 */
export function iconThemeHeld(): boolean {
    return held.theme !== null && held.dark !== null;
}

/** The icon the held theme gives a file, or null with no theme in force or no icon for it. */
export function themedFile(name: string): IconFace | null {
    const { theme, dark } = held;
    return theme === null || dark === null
        ? null
        : themedFileIcon(theme, name, languageOf(name, held.languages), dark);
}

/**
 * The icon the held theme gives a folder, or null with no theme in force or none for folders, in
 * which case the folder row draws its own glyph.
 */
export function themedFolder(name: string, open: boolean): IconFace | null {
    const { theme, dark } = held;
    return theme === null || dark === null ? null : themedFolderIcon(theme, name, open, dark);
}

/** Whether the theme in force asks for an explorer with no folder arrows; false with none held. */
export function iconThemeHidesArrows(): boolean {
    return held.theme?.hidesExplorerArrows === true;
}

/**
 * Whether the held theme draws an open folder of this name with an icon of its own, which a tree
 * with no arrows shows an open folder by; false with no theme in force.
 */
export function ownOpenFolder(name: string): boolean {
    const { theme, dark } = held;
    return theme !== null && dark !== null && hasOpenFolderIcon(theme, name, dark);
}
