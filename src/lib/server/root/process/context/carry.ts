// Layer 2, server. How the server context reaches a request: both server entry points put the one
// context on the raw Node request before Kit handles it, and a route or the hooks read it back from
// Kit's platform request. context.ts re-exports these, so an entry point imports them beside the
// context it builds.

import type { IncomingMessage } from 'node:http';
import type { ServerContext } from '../server-context.ts';

/** The Node request type used as the context carrier by both server entry points. */
export type OculusRequest = IncomingMessage & { oculus?: ServerContext };

/** Put a context on the raw request before Kit handles it. */
export function carryServerContext(request: IncomingMessage, context: ServerContext): void {
    (request as OculusRequest).oculus = context;
}

/** The built handler wrapped so every request carries the context before Kit sees it. */
export function carryingHandler<Response>(
    handler: (request: IncomingMessage, response: Response) => void,
    context: ServerContext
): (request: IncomingMessage, response: Response) => void {
    return (request, response) => {
        carryServerContext(request, context);
        handler(request, response);
    };
}

/** Read the context from Kit's platform request, with one clear startup error when it is absent. */
export function serverContext(platform: { req?: OculusRequest } | undefined): ServerContext {
    const context = platform?.req?.oculus;
    if (context === undefined) {
        throw new Error('Oculus server context is absent from event.platform.req');
    }
    return context;
}
