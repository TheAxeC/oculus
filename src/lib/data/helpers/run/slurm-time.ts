// Layer 1, data, pure. The seconds a Slurm time says, the one reading of a time the server's
// accounting parser (server/machine/hpc/poll/parse.ts) and Live HPC's used fraction of a running
// job's limit (state/system/machine/hpc/hpc.ts) both use, so a time reads one way on both sides.

/**
 * The seconds a Slurm time says, or null for a word such as `UNLIMITED`, `NOT_SET`, `INVALID` or
 * `N/A` and for empty text: with days, `days-hours[:minutes[:seconds]]`, the parts after the days
 * read from the left (`2-00:00:00`, 48 hours); without, up to three numbers read from the right,
 * seconds last (`1:28` is a minute and 28 seconds), with the fraction of a second after a dot the
 * accounting's CPU times carry (`00:01.500`).
 */
export function slurmSeconds(value: string): number | null {
    const found = /^(?:(\d+)-)?(\d+(?::\d+){0,2})(\.\d+)?$/.exec(value.trim());
    if (found === null) return null;
    // A group that did not match is undefined, which the match's type does not say.
    const days = found.at(1);
    const numbers = (found.at(2) ?? '').split(':').map(Number);
    const filler = Array<number>(3 - numbers.length).fill(0);
    const [hours = 0, minutes = 0, seconds = 0] =
        days === undefined ? [...filler, ...numbers] : [...numbers, ...filler];
    const fraction = Number(found.at(3) ?? 0);
    return ((Number(days ?? 0) * 24 + hours) * 60 + minutes) * 60 + seconds + fraction;
}
