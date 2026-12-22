// The hook endpoint. A route module may export only its verbs, so everything it does lives in
// lib/server/root/hooks.ts and this is the one line that joins them. POST only: a Notification and
// a Stop read nothing back beyond the { ok: true } their answer carries, and a UserPromptSubmit
// reads the name that waits for its session.

import { handleHookRequest } from '$lib/server/root/hooks';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = ({ request, locals }) =>
    handleHookRequest(request, locals.server.hooks);
