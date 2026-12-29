/*
 * The three tools (tools.cjs): their names and their place in hooked's list (part of every
 * session's prompt prefix), and the checks run() makes on the file before hooked shows it.
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { tools } = require('../tools.cjs')();
const tool = (name) => tools.find((t) => t.name === name);

describe('the tools', () => {
  it('are show_image, show_video and show_audio, in that order, after get_digest', () => {
    expect(tools.map((t) => t.name)).toEqual(['show_image', 'show_video', 'show_audio']);
    expect(tool('show_image').after).toEqual(['get_digest', 'get_stats', 'search_sessions']);
    expect(tool('show_video').after).toBe('show_image');
    expect(tool('show_audio').after).toBe('show_video');
  });

  it('take an absolute path, and checks only for video and audio', () => {
    for (const t of tools) expect(t.inputSchema).toMatchObject({ type: 'object', required: ['path'], additionalProperties: false });
    expect(tool('show_image').inputSchema.properties).not.toHaveProperty('checks');
    expect(tool('show_video').inputSchema.properties).toHaveProperty('checks');
    expect(tool('show_audio').inputSchema.properties).toHaveProperty('checks');
  });

  it('are offered while the showWork setting is on', () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '..', 'extension.json'), 'utf8'));
    const settings = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '..', 'settings.json'), 'utf8'));
    expect(manifest.toolsWhen).toBe('showWork');
    expect(settings.showWork).toEqual({ type: 'bool', default: true });
  });
});

describe('run()', () => {
  let dir;
  beforeAll(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hooked-show-work-'));
    for (const f of ['after.png', 'before.png', 'clip.mp4', 'take.mp3', 'notes.txt']) fs.writeFileSync(path.join(dir, f), 'x');
  });
  afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));
  const at = (f) => path.join(dir, f);

  it('accepts a file of its kind, and its before side', () => {
    expect(tool('show_image').run({ path: at('after.png'), compare: at('before.png') })).toEqual({ ok: true, data: 'Shown to the user in hooked. You do not see the image.' });
    expect(tool('show_video').run({ path: at('clip.mp4') })).toMatchObject({ ok: true });
    expect(tool('show_audio').run({ path: at('take.mp3') })).toMatchObject({ ok: true });
  });

  it('refuses a relative path, another kind of file, or a missing one', () => {
    expect(tool('show_image').run({ path: 'after.png' }).error).toMatch(/absolute path/);
    expect(tool('show_image').run({ path: at('notes.txt') }).error).toMatch(/not a supported image/);
    expect(tool('show_video').run({ path: at('take.mp3') }).error).toMatch(/not a supported video/);
    expect(tool('show_audio').run({ path: at('gone.mp3') }).error).toMatch(/file not found/);
    expect(tool('show_image').run({ path: at('after.png'), compare: at('gone.png') }).error).toMatch(/file not found/);
  });
});
