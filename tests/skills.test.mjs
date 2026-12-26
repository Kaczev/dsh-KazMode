import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { apply } from '../kaz/index.js';
import { loadIndex, renderIconMarkup, SETS } from '../kaz/skills/icon-craft/scripts/icons.mjs';

const names = [
  'icon-craft',
  'ui-taste',
  'windows-command-reliability',
  'write-like-a-person',
];
test('all packaged skills expose real bodies and dispose exactly once', () => {
  const registered = new Map();
  const disposers = [];
  apply({
    systemPrompt: { getSectionOrder: (key) => key === 'PLAN_POLICY' ? 200 : 120, section: () => () => {} },
    skills: { register(skill) {
      assert.ok(!registered.has(skill.name));
      registered.set(skill.name, skill);
      return () => registered.delete(skill.name);
    } },
    effect(make) { const dispose = make(); disposers.push(dispose); return dispose; },
  });
  assert.deepEqual([...registered.keys()], names);
  for (const [name, skill] of registered) {
    const text = readFileSync(new URL(`../kaz/skills/${name}/SKILL.md`, import.meta.url), 'utf8');
    assert.ok(text.endsWith(skill.content));
    assert.equal(skill.metadata.name, name);
    assert.ok(skill.description.length > 10);
    assert.equal(skill.invocation.modelInvocable, true);
    assert.ok(skill.resourceBase.path.includes(name));
    assert.ok(text.split('\n').length < 500);
  }
  for (const dispose of disposers.reverse()) dispose();
  assert.equal(registered.size, 0);
});

test('partial skill registration failure leaves no prompt or skill behind', () => {
  const cleanups = [];
  const active = new Set();
  try {
    assert.throws(() => apply({
      systemPrompt: { getSectionOrder: () => 100, section: () => { active.add('prompt'); return () => active.delete('prompt'); } },
      skills: { register(skill) {
        if (skill.name === 'windows-command-reliability') throw new Error('registration failed');
        active.add(skill.name);
        return () => active.delete(skill.name);
      } },
      effect(make) { const dispose = make(); cleanups.push(dispose); return dispose; },
    }), /registration failed/u);
  } finally {
    // Cordis owns effect rollback; model the same host responsibility on activation failure.
    for (const dispose of cleanups.reverse()) dispose();
  }
  assert.equal(active.size, 0);
});

test('navigation rules require inspected links and stale-cue correction', () => {
  const prompt = readFileSync(new URL('../kaz/prompt.md', import.meta.url), 'utf8');
  for (const fragment of ['Treat indexes as location aids, not authority', 'Correct them when they conflict with observed facts', 'relative links to inspected items']) assert.ok(prompt.includes(fragment), `missing navigation policy: ${fragment}`);
  assert.doesNotMatch(prompt, /Photoshop|Unity|ComfyUI|RootOfDecite|Kaczev/u);
});

test('removed skill is absent from discovery and current documentation', () => {
  const directories = readdirSync(new URL('../kaz/skills/', import.meta.url), { withFileTypes: true })
    .filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
  assert.deepEqual(directories, names);
  const prompt = readFileSync(new URL('../kaz/prompt.md', import.meta.url), 'utf8');
  assert.doesNotMatch(prompt, /baseline-isolation|dsh-plugin-field-guide|automation-recovery/u);
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  assert.doesNotMatch(readme, /automation-recovery/u);
});

test('Windows command skill retains shell, entry-point and file-access safeguards', () => {
  const windows = readFileSync(new URL('../kaz/skills/windows-command-reliability/SKILL.md', import.meta.url), 'utf8');
  for (const fragment of ['-LiteralPath', '$env:NAME', '$HOME', 'spaces and Chinese characters', 'received arguments and exit code', 'covered checks', 'cmd.exe', 'lock', 'sandbox denial', 'unsaved changes', 'every parent']) assert.ok(windows.includes(fragment));
  assert.doesNotMatch(windows, /Exercise only relevant edge cases/u);
});

test('ui-taste follows the scoped upstream design direction; icon-craft remains intact', () => {
  const uiTaste = readFileSync(new URL('../kaz/skills/ui-taste/SKILL.md', import.meta.url), 'utf8');
  for (const fragment of [
    'Respect the brief, language, identity, stack, accessibility and behavior',
    'Critique the biggest issue first',
    'Let one subject or typographic idea dominate',
    'Do not style operational tools like posters',
    'Let the actual product, interface, people or relevant photography carry the page',
    'Never invent claims, commands, terms, features or success',
    'reduced-motion preferences',
    'including 320px when relevant',
    'actual page in a browser',
  ]) assert.ok(uiTaste.includes(fragment), `missing ui-taste rule: ${fragment}`);
  const prompt = readFileSync(new URL('../kaz/prompt.md', import.meta.url), 'utf8');
  assert.doesNotMatch(prompt, /load `(?:ui-taste|icon-craft)`/u);

  const iconDir = fileURLToPath(new URL('../kaz/skills/icon-craft/', import.meta.url));
  const iconSkill = readFileSync(join(iconDir, 'SKILL.md'), 'utf8');
  for (const fragment of ['--inline', 'icons-credits.json', 'ic-tile', 'DSH_NODE_EXECUTABLE', 'Nominative trademark notice', 'Identity: own the square', 'Or draw bare', 'at 24px', 'ic-tile--glyph', 'Counterweight (optional)', 'For a wordmark (`w/h > 1.8`), pass `--tile`']) {
    assert.ok(iconSkill.includes(fragment), `missing icon-craft rule: ${fragment}`);
  }
  assert.doesNotMatch(iconSkill, /Marks are cropped to their pre-measured drawn bounds/u);
  for (const rel of ['SOURCE.json', 'scripts/icons.mjs', 'assets/index.json', 'assets/icon.css']) {
    assert.ok(existsSync(join(iconDir, rel)), `missing icon-craft asset: ${rel}`);
  }
  const resolverSource = readFileSync(join(iconDir, 'scripts/icons.mjs'), 'utf8');
  assert.doesNotMatch(resolverSource, /child_process|spawnSync|execFileSync|process\.exit\(/u);
  assert.ok(resolverSource.includes('<(metadata|title|desc)(?=[\\t\\n\\r />])'), 'SVG description stripping must avoid matching longer element names');
  assert.ok(resolverSource.includes("/gi, ' ')"), 'SVG description stripping must retain a separator');

  const idx = loadIndex();
  assert.ok(idx.apps.length >= 400);
  assert.ok(idx.files.length >= 30);
  assert.ok(idx.ui.length >= 400);
  assert.deepEqual(Object.keys(SETS).sort(), ['file', 'logos', 'si', 'ui']);

  const glyphMarkup = renderIconMarkup(
    { set: 'ui', name: 'arrow-right', title: 'arrow right', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><path d="M5 12h14"/></svg>', w: 24, h: 24 },
    { inline: true, size: 20 },
  );
  assert.match(glyphMarkup, /^<svg class="ic ic-svg ic-20" role="img" aria-label="arrow right"/u);
  assert.doesNotMatch(glyphMarkup, /width="24"/u);

  const brandTileMarkup = renderIconMarkup(
    { set: 'logos', name: 'stripe', title: 'Stripe', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 100"><path fill="#635bff" d="M0 0h240v100H0z"/></svg>', w: 240, h: 100, violet: true },
    { inline: true, tile: true, size: 32 },
  );
  assert.match(brandTileMarkup, /^<span class="ic-tile ic-tile--32 ic-tile--wide"><img class="ic ic-32 ic-wide" src="data:image\/svg\+xml,/u);
});

test('packaged frontmatter follows the strict loader contract', () => {
  // Source contracts are deliberately narrow: unexpected frontmatter must never silently lose metadata.
  for (const entry of readdirSync(new URL('../kaz/skills/', import.meta.url), { withFileTypes: true }).filter((item) => item.isDirectory())) {
    const source = readFileSync(new URL(`../kaz/skills/${entry.name}/SKILL.md`, import.meta.url), 'utf8');
    assert.match(source, /^---\r?\nname: [a-z0-9-]+\r?\ndescription: [^\r\n]+\r?\n---\r?\n/u);
  }
});
