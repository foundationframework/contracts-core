// @ottili/contracts-core — the runtime validator.
//
// Blueprint chapter 18: "Unknown or malformed 2xx payloads fail closed as `contract_violation`;
// they are never cast into the application." CURRENT_STATE_EVIDENCE records the v1 defect this
// replaces — a validator existed but was not integrated, so types were not runtime authority.
//
// The validator supports exactly the JSON Schema keywords the canonical contracts use and
// treats anything else as a hard error. A silently ignored keyword is how contract validation
// quietly stops validating; extending a schema therefore requires extending this file.

export type JsonSchema = { readonly [key: string]: unknown };

export interface SchemaViolation {
  readonly path: string;
  readonly keyword: string;
  readonly message: string;
}

export class SchemaSupportError extends Error {
  public override readonly name = 'SchemaSupportError';
}

const SUPPORTED = new Set([
  '$schema',
  '$id',
  '$ref',
  '$defs',
  'title',
  'description',
  'type',
  'properties',
  'required',
  'additionalProperties',
  'propertyNames',
  'maxProperties',
  'items',
  'minItems',
  'maxItems',
  'uniqueItems',
  'minLength',
  'maxLength',
  'minimum',
  'maximum',
  'enum',
  'const',
  'pattern',
  'format',
  'exclusiveMinimum',
  'exclusiveMaximum',
  'allOf',
  'oneOf',
  // Object cardinality. JSON Schema 2020-12; used by the message-catalogue contract to
  // bound the locale map on a catalogue entry (minProperties 1, maxProperties 16). Additive:
  // absent keywords are no-ops, so every existing contract is unchanged.
  'minProperties',
  'maxProperties',
  // `known` and `known_description` are Platform-authored annotations on a vocabulary keyword,
  // not assertions: `known` lists the canonical event types Platform emits itself, and a consumer
  // that pattern-matches against it stays valid when the list grows. They are additive-only and
  // carry no normative force, so the validator treats them as no-ops rather than as a schema the
  // admission profile must satisfy. `event.v1.schema.json` declares both; before this line the
  // validator threw `SchemaSupportError` on every admitted event, which is the failure mode the
  // "extend the validator, never the exception list" rule exists to prevent.
  'known',
  'known_description',
]);

/** Formats are assertions here, not annotations. An unknown format name is a support error. */
const FORMATS: Record<string, RegExp> = {
  'date-time': /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,9})?(Z|[+-]\d{2}:\d{2})$/,
  // Absolute URI (RFC 3986 scheme, then a non-empty remainder without whitespace or control characters).
  uri: /^[A-Za-z][A-Za-z0-9+.-]*:[^\s\x00-\x1f\x7f]+$/,
};

type JsonType = 'null' | 'boolean' | 'object' | 'array' | 'number' | 'integer' | 'string';

function typeOf(value: unknown): JsonType {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  const t = typeof value;
  if (t === 'number') return Number.isInteger(value) ? 'integer' : 'number';
  if (t === 'boolean' || t === 'string' || t === 'object') return t as JsonType;
  throw new SchemaSupportError(`value of type "${t}" is not JSON`);
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((v, i) => deepEqual(v, b[i]));
  }
  if (typeof a === 'object') {
    const ka = Object.keys(a as object).sort();
    const kb = Object.keys(b as object).sort();
    if (ka.length !== kb.length || ka.some((k, i) => k !== kb[i])) return false;
    return ka.every((k) =>
      deepEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]),
    );
  }
  return false;
}

function resolveRef(root: JsonSchema, ref: string): JsonSchema {
  if (!ref.startsWith('#/$defs/')) {
    throw new SchemaSupportError(`only local "#/$defs/" references are supported, got "${ref}"`);
  }
  const name = ref.slice('#/$defs/'.length);
  const defs = root['$defs'] as Record<string, JsonSchema> | undefined;
  const target = defs?.[name];
  if (!target) throw new SchemaSupportError(`unresolvable reference "${ref}"`);
  return target;
}

function check(
  schema: JsonSchema,
  value: unknown,
  path: string,
  root: JsonSchema,
  out: SchemaViolation[],
): void {
  for (const keyword of Object.keys(schema)) {
    if (!SUPPORTED.has(keyword)) {
      throw new SchemaSupportError(
        `unsupported schema keyword "${keyword}" at ${path} — extend the validator, never the exception list`,
      );
    }
  }

  if (typeof schema['$ref'] === 'string') {
    check(resolveRef(root, schema['$ref']), value, path, root, out);
    // Deliberately not returning: 2020-12 evaluates `$ref` alongside its siblings, and the
    // admission profile in `event.v1` is exactly a `$ref` plus a narrower `required` list. An
    // early return here would have accepted every event the profile exists to refuse.
    const siblings = Object.keys(schema).filter((k) => k !== '$ref');
    if (siblings.length === 0) return;
  }

  const add = (keyword: string, message: string): void => {
    out.push({ path, keyword, message });
  };

  // `undefined` is not a JSON value, and a document containing one is not a valid document — but
  // it is a *document*, not a bug in the validator. `JSON.parse` never produces one; an
  // in-process caller building an object literal does, and `{ x: undefined }` is a distinct
  // object from `{}` under `exactOptionalPropertyTypes`. Throwing here turned a contract
  // violation into a crash, which is the one outcome a validator must never produce.
  if (value === undefined) {
    add('type', 'undefined is not a JSON value; omit the property instead of setting it');
    return;
  }

  if (Array.isArray(schema['allOf'])) {
    (schema['allOf'] as JsonSchema[]).forEach((branch, i) =>
      check(branch, value, `${path}#allOf[${i}]`, root, out),
    );
  }

  if (Array.isArray(schema['oneOf'])) {
    // Exactly one, not at-least-one. `oneOf` is used here for genuinely disjoint alternatives —
    // a timestamp or null, a named rate or a fraction — and accepting a value that satisfies two
    // branches would mean the alternatives were never disjoint in the first place.
    const branches = schema['oneOf'] as JsonSchema[];
    const matched = branches.filter(
      (branch) => validate({ ...branch, $defs: root['$defs'] }, value).length === 0,
    );
    if (matched.length !== 1) {
      add(
        'oneOf',
        matched.length === 0
          ? `matches none of the ${branches.length} alternatives`
          : `matches ${matched.length} alternatives; they must be disjoint`,
      );
      return;
    }
  }

  if ('const' in schema && !deepEqual(value, schema['const'])) {
    add('const', `expected ${JSON.stringify(schema['const'])}`);
    return;
  }
  if (Array.isArray(schema['enum'])) {
    if (!schema['enum'].some((candidate) => deepEqual(value, candidate))) {
      add('enum', `expected one of ${JSON.stringify(schema['enum'])}`);
      return;
    }
  }

  const actual = typeOf(value);
  if (schema['type'] !== undefined) {
    const allowed = (
      Array.isArray(schema['type']) ? schema['type'] : [schema['type']]
    ) as JsonType[];
    const ok = allowed.includes(actual) || (allowed.includes('number') && actual === 'integer');
    if (!ok) {
      add('type', `expected ${allowed.join('|')}, got ${actual}`);
      return;
    }
  }

  if (typeof value === 'string') {
    const min = schema['minLength'];
    const max = schema['maxLength'];
    if (typeof min === 'number' && value.length < min) add('minLength', `shorter than ${min}`);
    if (typeof max === 'number' && value.length > max) add('maxLength', `longer than ${max}`);
    if (typeof schema['pattern'] === 'string' && !new RegExp(schema['pattern'], 'u').test(value)) {
      add('pattern', `does not match ${schema['pattern']}`);
    }
    if (typeof schema['format'] === 'string') {
      const re = FORMATS[schema['format']];
      if (!re) throw new SchemaSupportError(`unsupported format "${schema['format']}" at ${path}`);
      if (!re.test(value)) add('format', `not a valid ${schema['format']}`);
    }
  }

  if (typeof value === 'number') {
    const min = schema['minimum'];
    const max = schema['maximum'];
    if (typeof min === 'number' && value < min) add('minimum', `below ${min}`);
    if (typeof max === 'number' && value > max) add('maximum', `above ${max}`);
    const exMin = schema['exclusiveMinimum'];
    const exMax = schema['exclusiveMaximum'];
    if (typeof exMin === 'number' && value <= exMin) {
      add('exclusiveMinimum', `not above ${exMin}`);
    }
    if (typeof exMax === 'number' && value >= exMax) {
      add('exclusiveMaximum', `not below ${exMax}`);
    }
    if (
      (Array.isArray(schema['type']) ? schema['type'] : [schema['type']]).includes('integer') &&
      !Number.isInteger(value)
    ) {
      add('type', 'expected integer');
    }
  }

  if (Array.isArray(value)) {
    const min = schema['minItems'];
    const max = schema['maxItems'];
    if (typeof min === 'number' && value.length < min) add('minItems', `fewer than ${min} items`);
    if (typeof max === 'number' && value.length > max) add('maxItems', `more than ${max} items`);
    if (schema['uniqueItems'] === true) {
      for (let i = 0; i < value.length; i += 1) {
        for (let j = i + 1; j < value.length; j += 1) {
          if (deepEqual(value[i], value[j])) add('uniqueItems', `items ${i} and ${j} are equal`);
        }
      }
    }
    if (schema['items']) {
      value.forEach((item, i) =>
        check(schema['items'] as JsonSchema, item, `${path}[${i}]`, root, out),
      );
    }
  }

  if (actual === 'object') {
    const object = value as Record<string, unknown>;
    const properties = (schema['properties'] ?? {}) as Record<string, JsonSchema>;
    const objKeys = Object.keys(object);
    const objMin = schema['minProperties'];
    const objMax = schema['maxProperties'];
    if (typeof objMin === 'number' && objKeys.length < objMin) {
      add('minProperties', `fewer than ${objMin} properties`);
    }
    if (typeof objMax === 'number' && objKeys.length > objMax) {
      add('maxProperties', `more than ${objMax} properties`);
    }
    for (const key of (schema['required'] ?? []) as string[]) {
      // The path is the *missing field*, not the object that lacks it.
      //
      // Every other keyword in this function reports where the offending value is, and `required`
      // was the one exception: it reported the container and put the field's name in the message
      // text. A missing required field is the most common validation error there is, and it was
      // the one a client could least act on — `$.` names an object, and the only thing that says
      // which field to add lives in a sentence a form renderer cannot reach and a JSON pointer
      // cannot resolve. `additionalProperties` immediately below already does it this way.
      if (!Object.hasOwn(object, key)) {
        out.push({
          path: `${path}.${key}`,
          keyword: 'required',
          message: `missing required property "${key}"`,
        });
      }
    }
    const ap = schema['additionalProperties'];
    if (ap === false) {
      for (const key of Object.keys(object)) {
        // `Object.hasOwn`, not `in`.
        //
        // `in` walks the prototype chain, and the prototype chain of a schema's `properties` ends
        // in `Object.prototype` — where `__proto__`, `constructor` and `toString` live. A request
        // body that carried `{"__proto__": {...}}` therefore found a property that the contract
        // never declared, and the refusal for an undeclared field did not fire: the field was
        // "declared" by the prototype. The own properties are the declared ones.
        if (!Object.hasOwn(properties, key)) {
          out.push({
            path: `${path}.${key}`,
            keyword: 'additionalProperties',
            message: 'property is not declared by the contract',
          });
        }
      }
    } else if (ap && typeof ap === 'object') {
      // A shaped `additionalProperties` (the message-catalogue locale map: every value must be
      // an ICU message). This is additive — `false` above still rejects undeclared keys, and an
      // absent keyword still permits anything, so no existing contract changes behaviour.
      for (const [key, val] of Object.entries(object)) {
        if (key in properties) continue;
        check(ap as JsonSchema, val, `${path}.${key}`, root, out);
      }
    }
    const maxProps = schema['maxProperties'];
    if (typeof maxProps === 'number' && Object.keys(object).length > maxProps) {
      add('maxProperties', `more than ${maxProps} properties`);
    }
    if (schema['propertyNames']) {
      for (const key of Object.keys(object)) {
        check(schema['propertyNames'] as JsonSchema, key, `${path}.${key}#name`, root, out);
      }
    }
    for (const [key, sub] of Object.entries(properties)) {
      // The own property, again: an inherited `constructor` or `toString` is not a value of this
      // object, and validating it against the contract would be validating the wrong thing.
      if (Object.hasOwn(object, key)) check(sub, object[key], `${path}.${key}`, root, out);
    }
  }
}

/**
 * Select one `$defs` entry as a standalone schema.
 *
 * The `$defs` block travels with it. Handing a bare sub-schema to `validate` would make every
 * `#/$defs/...` inside it unresolvable — a support error that reads like a schema bug and
 * would have made `ACTION_RECEIPT_SCHEMA` unusable on its own.
 */
export function subSchema(root: JsonSchema, name: string): JsonSchema {
  const defs = root['$defs'] as Record<string, JsonSchema> | undefined;
  const target = defs?.[name];
  if (!target) throw new SchemaSupportError(`no "$defs/${name}" in this schema`);
  return { ...target, $defs: defs } as JsonSchema;
}

/** Validate `value` against `schema`. An empty array means the value is contract-valid. */
export function validate(schema: JsonSchema, value: unknown): SchemaViolation[] {
  const out: SchemaViolation[] = [];
  check(schema, value, '$', schema, out);
  return out;
}

/** True when `value` satisfies `schema`. */
export function isValid(schema: JsonSchema, value: unknown): boolean {
  return validate(schema, value).length === 0;
}

// ------------------------------------------------------------------------------------ pointers

const POINTER_PROPERTY = /^\.([A-Za-z_$][A-Za-z0-9_$-]*)/u;
const POINTER_INDEX = /^\[(\d+)\]/u;

/** RFC 6901 §3: `~` is `~0` and `/` is `~1`, in that order. */
const escapeToken = (token: string): string => token.replace(/~/gu, '~0').replace(/\//gu, '~1');

/**
 * A violation's `path`, as an RFC 6901 JSON Pointer.
 *
 * `SchemaViolation.path` is in the validator's own grammar — a dot, an unbracketed name, or a
 * bracketed index, appended to `$` — because that is the cheapest thing to build while walking and
 * because several tests pin it. Everything that *leaves* the process as a `field_errors[].path`
 * wants the other grammar, because RFC 6901 is the only string a client can resolve against the
 * document it sent without knowing anything about this validator.
 *
 * So the conversion lives here, next to the grammar that produces it, rather than in each of the
 * three places that publish a violation — the gateway, the SDK's outbound check and the SDK's
 * reading of a non-Problem body. A second copy is not a convenience: it is a second answer to
 * "what does `$.items[3]` mean", and the two answers were observed disagreeing on the same
 * mistake — the gateway naming `/correlation_id` and the SDK naming `$.correlation_id` for one
 * body, depending on which layer happened to catch it first.
 *
 * Two limits are worth stating rather than leaving to be discovered:
 *
 *   A name containing `.` or `[` is not expressible in the validator's own path grammar either, so
 *   a schema that declared one would produce a path whose token split is a guess. The guess is
 *   made rather than refused, because a pointer that says `/weird/key` for a property called
 *   `weird.key` still *names* the property, and a path that names it is more use to a caller than
 *   a refusal to answer.
 *
 *   A path that is not the validator's — a caller that hands us a pointer already — is returned
 *   unchanged, because re-interpreting it would be a way to turn a valid pointer into an invalid
 *   one.
 */
export function jsonPointerFor(path: string): string {
  if (typeof path !== 'string' || path === '') return '/';
  if (path === '$') return '/';
  // Not one of ours. A caller that hands us a pointer already gets it unchanged.
  if (!path.startsWith('$')) return path;
  const tokens: string[] = [];
  let rest = path.slice(1);
  for (;;) {
    if (rest === '') break;
    // A `propertyNames` violation points at the property whose *name* is wrong; the property
    // itself is what the caller has to edit, so the `#name` suffix is dropped rather than
    // becoming a token.
    if (rest === '#name') break;
    const index = POINTER_INDEX.exec(rest);
    if (index !== null) {
      tokens.push(index[1] as string);
      rest = rest.slice(index[0].length);
      continue;
    }
    if (rest.startsWith('.')) {
      const property = POINTER_PROPERTY.exec(rest);
      if (property === null) return path;
      tokens.push(property[1] as string);
      rest = rest.slice(property[0].length);
      continue;
    }
    return path;
  }
  if (tokens.length === 0) return '/';
  return `/${tokens.map(escapeToken).join('/')}`;
}
