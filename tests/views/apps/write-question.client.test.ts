// Layer 3, shared view partial test. The question a write of an app asks, made by the frame's
// methods (state/system/apps/frame/methods.ts) and drawn as the frame draws it
// (views/shared/writes/AskConfirm.svelte), in vitest's jsdom environment: what the app writes is
// all there however long it is, in the part of the dialog that scrolls, with both buttons beside
// it and the keyboard on Cancel.
//
// jsdom lays nothing out, so the height the text scrolls at is not covered; the look on landing
// covers it.
//
// @vitest-environment jsdom

import { flushSync, mount, tick, unmount } from 'svelte';
import { expect, it, onTestFinished } from 'vitest';
import { appsSettings, engineDir, loadConfig } from '../../../src/lib/data/sources/config.ts';
import {
    createMethods,
    type MethodsContext
} from '../../../src/lib/state/system/apps/frame/methods.ts';
import { t } from '../../../src/lib/state/shared/words/text.ts';
import AskConfirm from '../../../src/lib/views/shared/writes/AskConfirm.svelte';
import { fixtureApp } from '../../fixtures/entities-fixture.ts';
import { fixedLayout } from '../../ui/menu/jsdom-layout.ts';
import { installRealText } from '../shared/real-text.ts';

installRealText();
fixedLayout('.detail');

const settings = appsSettings(loadConfig(engineDir()).config);
const APP = fixtureApp({ title: 'Reading notes', writes: ['delete-entry'] });

it('shows all of a write of 5000 characters, with its two buttons', async () => {
    const asked: { message: string; detail: string }[] = [];
    const context = {
        alive: () => true,
        row: () => APP,
        settings: () => settings,
        confirm: (question: { message: string; detail: string }) => {
            asked.push(question);
            return Promise.resolve(false);
        }
    } as Partial<MethodsContext> as MethodsContext;
    const body = { id: 'n', note: `${'w'.repeat(4900)} the end` };
    await expect(createMethods(context).write('delete-entry', body)).rejects.toBe('declined');

    const [question] = asked;
    const drawn = mount(AskConfirm, {
        target: document.body,
        props: {
            asking: { ...question, act: () => undefined, focus: 'cancel' },
            onclose: () => undefined
        }
    });
    onTestFinished(async () => {
        await unmount(drawn);
    });
    for (let at = 0; at < 3; at += 1) {
        await tick();
        flushSync();
    }
    const dialog = document.querySelector('[role="alertdialog"]');
    expect(dialog?.querySelector('.detail')?.textContent).toBe(JSON.stringify(body));
    const buttons = [...(dialog?.querySelectorAll('button') ?? [])];
    expect(buttons.map((one) => one.textContent)).toEqual([
        t('ui.confirm_cancel'),
        t('ui.confirm_ok')
    ]);
    expect(document.activeElement).toBe(buttons[0]);
});
