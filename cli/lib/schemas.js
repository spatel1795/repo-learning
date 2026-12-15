import { readdirSync, readFileSync } from 'node:fs';
import Ajv2020 from 'ajv/dist/2020.js';

const SCHEMA_DIR = new URL('../../schemas/', import.meta.url);
const KINDS = ['course', 'glossary', 'map', 'lesson'];

const ajv = new Ajv2020({ allErrors: true, strict: true, discriminator: true });
for (const file of [
  ...readdirSync(new URL('interactions/', SCHEMA_DIR)).map((f) => `interactions/${f}`),
  ...KINDS.map((k) => `${k}.schema.json`),
]) {
  if (file.endsWith('.schema.json')) ajv.addSchema(JSON.parse(readFileSync(new URL(file, SCHEMA_DIR), 'utf8')));
}

const validators = Object.fromEntries(
  KINDS.map((kind) => [kind, ajv.getSchema(`https://github.com/spatel1795/repo-learning/schemas/${kind}.schema.json`)]),
);

// Validates one CourseFolder file. Returns [] when valid, else [{ path, message }]
// where `path` is a JSON pointer into the data ("" for the root).
export function validate(kind, data) {
  const fn = validators[kind];
  if (!fn) throw new Error(`unknown schema kind: ${kind}`);
  if (fn(data)) return [];
  return fn.errors.map((e) => ({ path: e.instancePath, message: describe(e) }));
}

function describe(e) {
  switch (e.keyword) {
    case 'required':
      return `missing required property "${e.params.missingProperty}"`;
    case 'additionalProperties':
      return `unknown property "${e.params.additionalProperty}"`;
    case 'enum':
      return `must be one of: ${e.params.allowedValues.join(', ')}`;
    case 'const':
      return `must be "${e.params.allowedValue}"`;
    default:
      return e.message;
  }
}
