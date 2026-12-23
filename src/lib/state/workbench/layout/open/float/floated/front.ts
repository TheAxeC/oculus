// Layer 2, client state. Which free float is in front of the others: the order they were pressed
// or gone to in, the last at the end. The order belongs to one window and is never saved; the
// attention record holds it and the float layer draws each float at the depth its rank gives.

/**
 * The free floats from the rearmost to the front: the ids `order` holds that are still free
 * floats, in that order, and in front of them the floats the order has not met, in the order the
 * floats are listed, so a float just made is drawn on top. An id of a float that no longer exists
 * is dropped.
 */
export function stackOf(order: readonly string[], free: readonly string[]): string[] {
    const live = new Set(free);
    const kept = order.filter((id) => live.has(id));
    const known = new Set(kept);
    return [...kept, ...free.filter((id) => !known.has(id))];
}

/** The stack after a press on `id`: that float last, or the stack as it was for an id not free. */
export function raised(order: readonly string[], free: readonly string[], id: string): string[] {
    const stack = stackOf(order, free);
    if (!free.includes(id)) return stack;
    return [...stack.filter((one) => one !== id), id];
}
