// Layer 2, server. The list price of a model's tokens, for the turns of the Timeline and for the
// agents of a session. The prices are the ones `@pydantic/genai-prices` ships with the version
// package.json pins; nothing here asks the network for newer ones.
//
// A model's price can depend on the length of one request's prompt (a long-context tier), so a
// price is taken per message, the usage of one request, and a turn's or an agent's cost is the sum
// of its messages' prices. The library prices a key under the key it is a part of: the input
// counts every input token, cache reads and writes included, and `cache_write_tokens` counts every
// cache write with `cache_write_1h_tokens` the part of it written for an hour, which is priced at
// the hour's rate and the rest at the five-minute rate.

import { calcPrice } from '@pydantic/genai-prices';

/** One message's tokens by kind, as the usage of a Claude transcript splits them. */
export type MessageTokens = {
    /** The input read neither from nor into the prompt cache. */
    input: number;
    output: number;
    cacheRead: number;
    /** Every token written to the prompt cache. */
    cacheWrite: number;
    /** The part of `cacheWrite` written for an hour. */
    cacheWrite1h: number;
};

/**
 * The list price in dollars of one message's tokens on `model`, or null when the price list does
 * not know the model or the counts are not ones it prices (a part larger than its whole).
 */
export function messagePrice(model: string, tokens: MessageTokens): number | null {
    if (model === '') return null;
    const usage = {
        input_tokens: tokens.input + tokens.cacheWrite + tokens.cacheRead,
        output_tokens: tokens.output,
        cache_read_tokens: tokens.cacheRead,
        cache_write_tokens: tokens.cacheWrite,
        cache_write_1h_tokens: tokens.cacheWrite1h
    };
    try {
        return calcPrice(usage, model)?.total_price ?? null;
    } catch {
        return null;
    }
}
