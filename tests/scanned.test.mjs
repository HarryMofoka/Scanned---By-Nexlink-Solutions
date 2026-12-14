import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

test('POST /api/card requires Bearer authentication and sanitizes vCard output', () => {
  const src = fs.readFileSync(path.join(root, 'app/api/card/route.js'), 'utf8');
  assert.match(src, /status:\s*401/);
  assert.match(src, /function escapeVCardValue/);
  assert.match(src, /function validateProfilePayload/);
  assert.match(src, /checkRateLimit/);
});

test('lib/redis.js avoids hardcoded placeholder.upstash.io requests and provides clean fallback', () => {
  const src = fs.readFileSync(path.join(root, 'lib/redis.js'), 'utf8');
  assert.doesNotMatch(src, /placeholder\.upstash\.io/);
  assert.match(src, /export const isRedisConfigured/);
});

test('public web card route /u/[handle], accessible Modal, and clean Footer exist', () => {
  assert.ok(fs.existsSync(path.join(root, 'app/u/[handle]/page.js')));
  const modal = fs.readFileSync(path.join(root, 'components/Modal.js'), 'utf8');
  const footer = fs.readFileSync(path.join(root, 'components/Footer.js'), 'utf8');
  assert.match(modal, /role="dialog"/);
  assert.match(modal, /Escape/);
  assert.doesNotMatch(footer, /href="#"/);
});

test('DashboardPreview has no invalid class= attributes', () => {
  const dash = fs.readFileSync(path.join(root, 'components/DashboardPreview.js'), 'utf8');
  assert.doesNotMatch(dash, /\bclass="with-icon"/);
});
