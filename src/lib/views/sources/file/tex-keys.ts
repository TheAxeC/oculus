// Layer 3, view helper. The LaTeX keys of a PDF tab (File.svelte), the ones the source tab has:
// Build on Cmd+Alt+B, Clean on Cmd+Alt+C and View PDF on Cmd+Alt+V (Ctrl+Alt off macOS), read from
// the physical key since Option types another character on macOS.

import { onMac } from '$lib/ui/controls/editor/kit/load';

/** What the three keys run. */
export type TexRuns = { build: () => void; clean: () => void; view: () => void };

/** Run what a key press asks of the PDF's LaTeX root; true when the key was one of the three. */
export function texKey(event: KeyboardEvent, runs: TexRuns): boolean {
    const mac = onMac();
    if (!(mac ? event.metaKey : event.ctrlKey) || !event.altKey) return false;
    if (event.shiftKey || (mac ? event.ctrlKey : event.metaKey)) return false;
    if (event.code === 'KeyB') runs.build();
    else if (event.code === 'KeyC') runs.clean();
    else if (event.code === 'KeyV') runs.view();
    else return false;
    return true;
}
