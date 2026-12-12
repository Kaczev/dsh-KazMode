import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { parse } from 'yaml';
import * as overlay from '../kaz/index.js';

const prompt = readFileSync(new URL('../kaz/prompt.md', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const skillUrl = new URL('../kaz/skills/write-like-a-person/SKILL.md', import.meta.url);
const skillSource = readFileSync(skillUrl, 'utf8');

// A deliberately small model of the inspected registries. Presets share these
// global maps; disposing a preset never disposes its Host overlay.
function host() {
  const sections = new Map();
  const skills = new Map();
  const calls = [];
  const orders = { DEPLOYMENT_PERSONA_PREFIX: 120, PLAN_POLICY: 200 };
  const register = (map, entry) => {
    assert.ok(!map.has(entry.name), `duplicate registration: ${entry.name}`);
    map.set(entry.name, entry);
    let active = true;
    return () => {
      if (active) map.delete(entry.name);
      active = false;
    };
  };
  const services = {
    systemPrompt: {
      getSectionOrder(key) {
        calls.push(key);
        assert.ok(Object.hasOwn(orders, key));
        return orders[key];
      },
      section: (entry) => register(sections, entry),
    },
    skills: { register: (entry) => register(skills, entry) },
  };
  return {
    sections, skills, calls, services,
    mount() {
      const disposers = [];
      const dispose = () => {
        for (const cleanup of disposers.splice(0).reverse()) cleanup();
      };
      const ctx = { ...services, effect(create) {
        const cleanup = create();
        assert.equal(typeof cleanup, 'function');
        disposers.push(cleanup);
        return cleanup;
      } };
      try { overlay.apply(ctx); } catch (error) { dispose(); throw error; }
      return dispose;
    },
    assemble(scoped = []) {
      const effective = new Map(sections);
      for (const entry of scoped) effective.set(entry.name, entry);
      const result = [...effective.values()].sort((a, b) => a.order - b.order);
      const complete = result.find((entry) => entry.complete);
      return complete ? [complete] : result;
    },
  };
}

test('prompt matches the local policy without restoring removed rules', () => {
  assert.equal(createHash('sha256').update(prompt).digest('hex'), '6691b7f1e3daa3552e6701385109fca21802b25c26de91d273c1349a9b557c6d');
  assert.deepEqual([...prompt.matchAll(/^## (.+)$/gmu)].map((match) => match[1]), [
    'Goals and Decisions', 'Authorization and Clarification', 'Acceptance and Delivery',
    'Project Navigation and File Management', 'Conditional Protocols',
  ]);
  assert.doesNotMatch(prompt, /You are a coding agent|\{\{model\}\}|Respond in Chinese by default|Be direct: match the length/u);
  assert.doesNotMatch(prompt, /establish observable completion criteria|confirm the effect with minimal readback|low-impact matters|Do not write navigation during read-only analysis|user-confirmed HTML plan|Verify the update result/u);
});

const policies = {
  'decision and authorization boundaries': [
    'Gather only facts that could change the decision',
    'Briefly compare viable trade-offs',
    'choose the best fit, then plan and implement only the necessary changes',
    'Check stated premises against observations and flag discrepancies',
    'The user sets the goal',
    'Ask before using broader permissions',
    'keep implementation targets read-only',
    'ask one open question about the user\'s priority',
    'show a revisable proposal before implementation',
  ],
  'proactive reachable navigation': [
    'In authorized development, add minimal navigation',
    'for new modules or directories',
    'tracing across files or directories',
    'For a single-file change with no structural impact, correct affected entries only',
    'add a brief root `INDEX.md`',
    'linked from its nearest parent',
    'do not create a parallel tree',
    'Omit unchecked scopes or mark them unknown',
    'search only the relevant scope',
    'Treat indexes as location aids, not authority',
    'Correct them when they conflict with observed facts',
  ],
  'file ownership and workspace hygiene': [
    'choose its location by responsibility',
    'inspect nearby conventions, and follow them',
    'Put source, tests, durable docs/design references, reusable scripts, and generated output in their owning locations',
    'task-specific temporary/output locations',
    'Exclude them from source navigation and packages unless needed',
    'Preserve user content and unrelated files',
    'update affected imports, links, tests, and packaging paths',
  ],
  'HTML preview and visual skill boundaries': [
    'UI, layout, or art proposals in directly renderable HTML',
    'not as prose formatted like a page',
    'Use another format or omit preview when requested',
    'Non-visual tasks need no HTML',
    'mark mock boundaries',
    'keep the editable source',
    'use the existing preview surface',
    'Load `ui-taste` when visual design or frontend implementation begins',
    'Also load `icon-craft` when selecting or presenting brand, file-type, or UI icons',
  ],
  'goal state and native policy': [
    '### Relevant Goal Exists',
    'Ending a reply does not stop goal continuation',
    'read the goal and reconcile it',
    'verified completion → `complete`',
    'useful authorized work remains → active',
    'unable to continue → `blocked` when allowed',
    'user requests a pause → `pause` when allowed',
  ],
};
for (const [policy, fragments] of Object.entries(policies)) {
  test(`prompt retains ${policy}`, () => {
    for (const fragment of fragments) assert.ok(prompt.includes(fragment), `missing policy: ${fragment}`);
  });
}

test('writing skill applies to all agent-produced text in prompt and catalog', () => {
  const { description } = parse(/^---\r?\n([\s\S]*?)\r?\n---/u.exec(skillSource)[1]);
  for (const fragment of [
    'Use `write-like-a-person` whenever the agent produces or revises text',
    'including ordinary chat, explanations, plans, progress updates, and completion summaries',
    'Load the full skill via `skill` before producing or revising text',
    'reuse it while its instructions remain in context',
  ]) assert.ok(prompt.includes(fragment), `missing writing rule: ${fragment}`);
  assert.match(description, /Use whenever the agent produces or revises text/u);
});

test('Host overlay preserves native persona and follows central placement', () => {
  assert.equal(overlay.name, 'kaz');
  assert.deepEqual(overlay.inject, ['systemPrompt', 'skills']);
  const runtime = host();
  const dispose = runtime.mount();
  const section = runtime.sections.get('kaz:preferences');
  assert.deepEqual(runtime.calls, ['DEPLOYMENT_PERSONA_PREFIX', 'PLAN_POLICY']);
  assert.equal(section.order, 160);
  assert.equal(section.text.replaceAll('\r\n', '\n'), prompt);
  assert.equal(section.interpolate, false);
  assert.equal(section.complete, undefined);
  for (const mode of ['standard', 'ptc', 'custom']) {
    const persona = { name: 'persona', order: 120, text: `Native ${mode} {{model}}` };
    const plan = { name: 'plan', order: 200, text: 'Native plan policy' };
    assert.deepEqual(runtime.assemble([persona, plan]), [persona, section, plan]);
    assert.equal(runtime.sections.size, 1);
  }
  dispose();
});

test('runtime skill exposes full actual body, frontmatter, and package-local resources', () => {
  const runtime = host();
  const dispose = runtime.mount();
  const skill = runtime.skills.get('write-like-a-person');
  const [, frontmatter, body] = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/u.exec(skillSource);
  const metadata = parse(frontmatter);
  assert.deepEqual(skill.metadata, metadata);
  assert.equal(skill.name, metadata.name);
  assert.equal(skill.description, metadata.description);
  assert.equal(skill.source, 'runtime');
  assert.equal(skill.content, body);
  assert.deepEqual([...skill.content.matchAll(/^## (.+)$/gmu)].map((match) => match[1]), [
    'Match the style', 'Organize information', 'Complete sentences', 'Use 比拟',
  ]);
  assert.ok(skill.content.includes('match its register, vocabulary, sentence rhythm, punctuation, openings, and transitions'));
  assert.ok(skill.content.includes('moving from known to new'));
  assert.equal(skill.content.match(/Write complete prose sentences with an explicit subject\./gu)?.length, 1);
  assert.ok(skill.content.includes('personification presents a nonhuman subject as human'));
  assert.ok(skill.content.includes('objectification presents a human subject as nonhuman'));
  assert.ok(skill.content.includes('do not let it obscure what literally happened'));
  assert.doesNotMatch(skill.content, /^- (?:No|Yes|Machine|Person):/mu);
  assert.equal(skill.path, fileURLToPath(skillUrl));
  assert.deepEqual(skill.resourceBase, {
    kind: 'directory', path: fileURLToPath(new URL('./', skillUrl)),
  });
  assert.deepEqual(skill.invocation, { modelInvocable: true, userInvocable: true });
  dispose();
});

test('enable/disable/re-enable produces no duplicates or leaked registrations', () => {
  const runtime = host();
  const nativeDispose = runtime.services.systemPrompt.section({ name: 'native', order: 120, text: 'Native' });
  for (let i = 0; i < 3; i++) {
    const dispose = runtime.mount();
    assert.equal(runtime.sections.size, 2);
    assert.equal(runtime.skills.size, 4);
    assert.throws(() => runtime.mount(), /duplicate registration: kaz:preferences/u);
    assert.equal(runtime.sections.size, 2);
    assert.equal(runtime.skills.size, 4);
    dispose();
    dispose();
    assert.deepEqual([...runtime.sections.keys()], ['native']);
    assert.equal(runtime.skills.size, 0);
  }
  nativeDispose();
  assert.equal(runtime.sections.size, 0);
});

test('failed activation rolls back the prompt registration', () => {
  const runtime = host();
  runtime.services.skills.register = () => { throw new Error('skill unavailable'); };
  assert.throws(() => runtime.mount(), /skill unavailable/u);
  assert.equal(runtime.sections.size, 0);
  assert.equal(runtime.skills.size, 0);
});

test('complete prompt naturally overrides overlay without assembly interception', () => {
  const runtime = host();
  const dispose = runtime.mount();
  const complete = { name: 'custom', order: 0, complete: true, text: 'Complete custom prompt' };
  assert.deepEqual(runtime.assemble([complete]), [complete]);
  assert.equal(runtime.sections.size, 1);
  assert.equal(runtime.skills.size, 4);
  assert.equal(runtime.assemble().length, 1);
  dispose();
});
