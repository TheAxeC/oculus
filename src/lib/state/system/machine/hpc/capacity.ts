// Layer 2, client state. Live HPC's Cluster capacity read from `sinfo`'s rows, one per partition
// and node state: each partition's bar, its nodes split into idle (free), mixed (partly in use),
// allocated (full, or completing or draining their jobs) and out (down, drained, reserved, in
// maintenance, not responding, rebooting or powering down, so not usable), and each partition's
// node groups, one per row of it, said in words with the GPUs a node of the group holds. The
// words and the colours are chosen here so the view only draws them.
import type { HpcPartition } from '../../../../data/model/index.ts';
import { plural, t } from '../../../shared/words/text.ts';

/** The four parts of a partition's bar, in the order they are drawn. */
export type NodePart = 'idle' | 'mixed' | 'allocated' | 'out';

export type PartitionMeter = {
    name: string;
    idle: number;
    mixed: number;
    allocated: number;
    out: number;
    total: number;
    gpu: boolean;
};

/** The colour of each part of a bar and of the dot of a node group of that part. */
const PART_TONES: Readonly<Record<NodePart, string>> = {
    idle: 'green',
    mixed: 'amber',
    allocated: 'red',
    out: 'slate'
};

/** The marks `sinfo` sets after a node state, each with its words. */
const MARKS: Readonly<Record<string, () => string>> = {
    '~': () => t('hpc.node_mark_off'),
    '#': () => t('hpc.node_mark_powering_up'),
    '%': () => t('hpc.node_mark_powering_down'),
    '!': () => t('hpc.node_mark_power_down_due'),
    '*': () => t('hpc.node_mark_not_responding'),
    $: () => t('hpc.node_mark_maintenance'),
    '@': () => t('hpc.node_mark_reboot_due'),
    '^': () => t('hpc.node_mark_rebooting'),
    '-': () => t('hpc.node_mark_planned')
};

/** The words of each short state `sinfo -o %t` prints; another state is said as it is printed. */
const STATES: Readonly<Record<string, () => string>> = {
    idle: () => t('hpc.node_idle'),
    mix: () => t('hpc.node_mixed'),
    alloc: () => t('hpc.node_allocated'),
    comp: () => t('hpc.node_completing'),
    drain: () => t('hpc.node_drained'),
    drng: () => t('hpc.node_draining'),
    down: () => t('hpc.node_down'),
    resv: () => t('hpc.node_reserved'),
    maint: () => t('hpc.node_maintenance'),
    plnd: () => t('hpc.node_planned'),
    fail: () => t('hpc.node_failed'),
    failg: () => t('hpc.node_failing'),
    boot: () => t('hpc.node_booting'),
    futr: () => t('hpc.node_future'),
    unk: () => t('hpc.node_unknown')
};

/** A node state as `sinfo` prints it, split into its state and the marks after it. */
function splitState(state: string): { base: string; marks: string } {
    const found = /^(.*?)([~#%!*$@^-]*)$/.exec(state.trim());
    return { base: (found?.[1] ?? state).toLowerCase(), marks: found?.[2] ?? '' };
}

/**
 * The marks after which a node takes no job whatever its state says: a maintenance reservation,
 * not responding, rebooting and powering down.
 */
const OUT_MARKS = /[$*^%]/;

/**
 * The part of a bar a node state counts in: idle, mixed, allocated (completing and draining nodes
 * still run their jobs), and out for every state a job cannot be placed on and for a node whose
 * mark says it takes no job (`idle$` in maintenance, `idle*` not responding).
 */
function nodePart(state: string): NodePart {
    const { base, marks } = splitState(state);
    if (OUT_MARKS.test(marks)) return 'out';
    if (base === 'idle') return 'idle';
    if (base === 'mix') return 'mixed';
    if (base === 'alloc' || base === 'comp' || base === 'drng') return 'allocated';
    return 'out';
}

/** Each partition's bar, in the order `sinfo` first names the partition. */
export function partitionMeters(rows: readonly HpcPartition[]): PartitionMeter[] {
    const found = new Map<string, PartitionMeter>();
    for (const row of rows) {
        const meter = found.get(row.partition) ?? {
            name: row.partition,
            idle: 0,
            mixed: 0,
            allocated: 0,
            out: 0,
            total: 0,
            gpu: false
        };
        meter[nodePart(row.state)] += row.nodes;
        meter.total += row.nodes;
        meter.gpu ||= /gpu/i.test(row.partition) || /gpu/i.test(row.gres);
        found.set(row.partition, meter);
    }
    return [...found.values()];
}

/** The hover words of each part of a bar, for its count of nodes. */
const PART_WORDS: Readonly<Record<NodePart, (nodes: number) => string>> = {
    idle: (nodes) => plural('hpc.bar_idle', nodes, nodes),
    mixed: (nodes) => plural('hpc.bar_mixed', nodes, nodes),
    allocated: (nodes) => plural('hpc.bar_allocated', nodes, nodes),
    out: (nodes) => plural('hpc.bar_out', nodes, nodes)
};

/** The hover words of one part of a bar: its nodes and what they are. */
export function partWords(part: NodePart, nodes: number): string {
    return PART_WORDS[part](nodes);
}

/** A node state in words: the state, then each mark's words ("idle, off" for `idle~`). */
function nodeStateWords(state: string): string {
    const { base, marks } = splitState(state);
    const said = Object.hasOwn(STATES, base) ? STATES[base]() : base;
    const marked: string[] = [];
    for (const mark of marks) if (Object.hasOwn(MARKS, mark)) marked.push(MARKS[mark]());
    return [said, ...marked].join(t('hpc.node_join'));
}

/**
 * The GPUs a node holds, read from the generic resources `sinfo -o %G` prints
 * (`gpu:a40:4(S:0-1)`, `gpu:2`), as their type and count; empty for a node with none.
 */
function nodeGpuWords(gres: string): string {
    const typed = /gpu:([^:(,]+):(\d+)/i.exec(gres);
    if (typed !== null) {
        const count = Number(typed[2]);
        return count === 0 ? '' : t('hpc.gpu_typed', typed[1], count);
    }
    const bare = /gpu:(\d+)/i.exec(gres);
    const count = bare === null ? 0 : Number(bare[1]);
    return count === 0 ? '' : plural('hpc.gpu_count', count, count);
}

/** One node group of a partition: its nodes in words, the colour of its dot and its GPUs. */
export type NodeGroup = { key: string; words: string; tone: string; gpus: string };

/** The node groups of one partition, one per `sinfo` row of it, in `sinfo`'s order. */
export function nodeGroups(rows: readonly HpcPartition[], partition: string): NodeGroup[] {
    return rows.flatMap((row, at) =>
        row.partition === partition
            ? [
                  {
                      key: `${row.state}:${at}`,
                      words: plural(
                          'hpc.node_group',
                          row.nodes,
                          row.nodes,
                          nodeStateWords(row.state)
                      ),
                      tone: PART_TONES[nodePart(row.state)],
                      gpus: nodeGpuWords(row.gres)
                  }
              ]
            : []
    );
}
