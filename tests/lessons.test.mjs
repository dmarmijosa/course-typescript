import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createContext, runInContext } from 'node:vm';
import { once } from 'node:events';

const root = new URL('../', import.meta.url);
const lessonNames = ['app', 'analytics', 'basics', 'objs-arrays-enums', 'union-aliases'];

function loadLessons() {
  const messages = [];
  const context = createContext({console: {log: value => messages.push(value)}});
  for (const lessonName of lessonNames) {
    const source = readFileSync(new URL(`dist/${lessonName}.js`, root), 'utf8');
    runInContext(source, context);
  }
  return {context, messages};
}

test('all five compiled lesson scripts run together', () => {
  const {messages} = loadLessons();
  assert.equal(messages.length, 9);
  assert.deepEqual(messages.slice(1), [
    'welcome.....', 'Result is: 7.8', 'Maximilian',
    'SPORTS', 'COOKING', 56, 56, 'MaxAnna'
  ]);
});

test('add returns the result or prints it as requested', () => {
  const {context, messages} = loadLessons();
  assert.equal(runInContext('add(2, 3, false, "Total: ")', context), 5);
  assert.equal(runInContext('add(2, 3, true, "Total: ")', context), undefined);
  assert.equal(messages.at(-1), 'Total: 5');
});

test('combine honors the requested conversion', () => {
  const {context} = loadLessons();
  assert.equal(runInContext('combine("12", 8, "as-number")', context), 20);
  assert.equal(runInContext('combine(12, 8, "as-text")', context), '128');
  for (const input of ['"abc"', '""', '"  "', 'Infinity']) {
    assert.throws(() => runInContext(`combine(${input}, 1, "as-number")`, context),
      {name: 'RangeError'});
  }
});

test('local server serves only the index and five scripts', {timeout: 10000}, async () => {
  const child = spawn(process.execPath, ['server.mjs'], {
    cwd: root, env: {...process.env, PORT: '0'}, stdio: ['ignore', 'pipe', 'pipe']
  });
  try {
    let output = '';
    const baseUrl = await new Promise((resolve, reject) => {
      child.once('error', reject);
      child.once('exit', code => reject(new Error(`Server exited: ${code}`)));
      child.stdout.on('data', chunk => {
        output += chunk;
        const match = output.match(/Listening on (http:\/\/127\.0\.0\.1:\d+)/);
        if (match) resolve(match[1]);
      });
    });
    const index = await fetch(baseUrl);
    assert.equal(index.status, 200);
    const html = await index.text();
    for (const lessonName of lessonNames) {
      const filePath = `dist/${lessonName}.js`;
      assert.ok(html.includes(`src="${filePath}"`));
      const scriptResponse = await fetch(`${baseUrl}/${filePath}`);
      assert.equal(scriptResponse.status, 200);
      assert.match(scriptResponse.headers.get('content-type'), /javascript/);
      const scriptText = await scriptResponse.text();
      assert.equal(scriptText, readFileSync(new URL(filePath, root), 'utf8'));
    }
    assert.equal((await fetch(baseUrl + '/package.json')).status, 404);
    assert.equal((await fetch(baseUrl + '/dist/unknown.js')).status, 404);
    assert.equal((await fetch(baseUrl, {method: 'POST'})).status, 405);
    const headResponse = await fetch(baseUrl, {method: 'HEAD'});
    assert.equal(headResponse.status, 200);
    assert.equal(await headResponse.text(), '');
  } finally {
    if (child.exitCode === null) {
      child.kill();
      await once(child, 'exit');
    }
  }
});
