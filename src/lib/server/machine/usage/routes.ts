// Layer 2, server. The usage POSTs are read only after the same ServerContext token check as the
// HPC refresh route: the refresh calls that context's refresher for the Claude account of a label,
// and the remote one connects a folder of such an account, or disconnects one, through the
// refresher's keeper.

import { json } from '@sveltejs/kit';
import { gatedBody } from '../../core/auth.ts';
import type { RemoteAnswer } from './remote/keeper.ts';

export type UsageRefreshTarget = {
    token: string;
    refresh: (label: string) => Promise<boolean>;
};

export async function handleUsageRefresh(
    request: Request,
    target: UsageRefreshTarget
): Promise<Response> {
    const body = await gatedBody(request, target.token);
    if (body instanceof Response) return body;
    const label = body.account;
    if (typeof label !== 'string' || label === '')
        return json({ error: 'bad account' }, { status: 400 });
    if (!(await target.refresh(label)))
        return json({ error: 'account not found' }, { status: 404 });
    return json({ status: 'ok' });
}

export type UsageRemoteTarget = {
    token: string;
    /** Connect a folder of the account of a label; null when no account has the label. */
    connect: (label: string, folder: string) => Promise<RemoteAnswer | null>;
    /** Disconnect the folder whose server runs in a terminal, by the terminal's id. */
    disconnect: (terminal: string) => Promise<RemoteAnswer>;
};

/**
 * Connect a folder of an account (`connect: true` with the account's label and the folder), or
 * disconnect one (`connect: false` with the id of its terminal). A refusal answers with the
 * keeper's word for it as `error` and what the system said of it as `said`.
 */
export async function handleUsageRemote(
    request: Request,
    target: UsageRemoteTarget
): Promise<Response> {
    const body = await gatedBody(request, target.token);
    if (body instanceof Response) return body;
    const { account, folder, terminal, connect } = body;
    let answer: RemoteAnswer | null;
    if (connect === true) {
        if (typeof account !== 'string' || account === '')
            return json({ error: 'bad account' }, { status: 400 });
        if (typeof folder !== 'string' || folder === '')
            return json({ error: 'bad folder' }, { status: 400 });
        answer = await target.connect(account, folder);
    } else if (connect === false && typeof terminal === 'string') {
        answer = await target.disconnect(terminal);
    } else return json({ error: 'bad body' }, { status: 400 });
    if (answer === null) return json({ error: 'account not found' }, { status: 404 });
    if (answer.ok) return json({ status: 'ok' });
    const { refusal, said } = answer;
    const status = refusal === 'bad folder' ? 400 : 409;
    return json({ error: refusal, said }, { status });
}
