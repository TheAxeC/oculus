// Layer 2, server. What a host has written to its standard error, every line of it. A write that
// ends in the middle of a line is held until the line is finished, and `lines()` shows it as the
// last line meanwhile. `taken()` counts every byte the output has taken, so it changes with every
// write and a reader of the lines knows when to read them again.

/** The output of one host. */
export type HostOutput = {
    /** Take a chunk of text the host wrote. */
    write(chunk: string): void;
    /** Take a line the server itself adds, such as the way the host ended. */
    note(line: string): void;
    /** Every line, the oldest first, with an unfinished line last. */
    lines(): string[];
    /** The bytes taken since the output was made. */
    taken(): number;
};

/** A host's output. */
export function createOutput(): HostOutput {
    const kept: string[] = [];
    let open = '';
    let taken = 0;

    return {
        write(chunk) {
            taken += Buffer.byteLength(chunk, 'utf8');
            const parts = (open + chunk).split('\n');
            open = parts.pop() ?? '';
            for (const line of parts) kept.push(line.endsWith('\r') ? line.slice(0, -1) : line);
        },
        note(line) {
            taken += Buffer.byteLength(line, 'utf8') + 1;
            kept.push(line);
        },
        lines: () => (open === '' ? [...kept] : [...kept, open]),
        taken: () => taken
    };
}
