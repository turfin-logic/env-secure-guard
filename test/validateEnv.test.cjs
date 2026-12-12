'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { validateEnv } = require('../dist/index.js');

test('validates required, default, number, boolean, and optional fields', () => {
  const env = validateEnv(
    {
      PORT: { type: 'number', default: 3000 },
      DATABASE_URL: { type: 'string', required: true },
      ENABLE_FEATURE_X: { type: 'boolean' },
      OPTIONAL_NOTE: { type: 'string' },
    },
    {
      DATABASE_URL: 'postgres://localhost/app',
      ENABLE_FEATURE_X: 'true',
    }
  );

  assert.equal(env.PORT, 3000);
  assert.equal(env.DATABASE_URL, 'postgres://localhost/app');
  assert.equal(env.ENABLE_FEATURE_X, true);
  assert.equal(env.OPTIONAL_NOTE, undefined);
});

test('throws explicit error when required variable is missing', () => {
  assert.throws(
    () => validateEnv({ DATABASE_URL: { type: 'string', required: true } }, {}),
    /Missing required environment variable: DATABASE_URL/
  );
});

test('rejects invalid numbers and failing custom validators', () => {
  assert.throws(
    () => validateEnv({ PORT: { type: 'number', required: true } }, { PORT: 'abc' }),
    /must be a valid number/
  );

  assert.throws(
    () =>
      validateEnv(
        { ORG_ID: { type: 'string', required: true, validate: (v) => v.startsWith('org_') } },
        { ORG_ID: 'user_123' }
      ),
    /failed custom validation/
  );
});
