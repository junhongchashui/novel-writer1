import type { ZodSchema, ZodTypeAny } from 'zod';

export interface JsonSchema {
  type?: string;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  items?: JsonSchema;
  enum?: (string | number)[];
  description?: string;
  additionalProperties?: boolean;
  nullable?: boolean;
  minLength?: number;
  maxLength?: number;
  anyOf?: JsonSchema[];
}

type ZodDef = Record<string, unknown> & {
  typeName: string;
  values?: unknown;
  type?: ZodTypeAny;
  innerType?: ZodTypeAny;
  schema?: ZodTypeAny;
  checks?: Array<{ kind: string; value?: unknown }>;
};

export function zodToJsonSchema(schema: ZodSchema): JsonSchema {
  const def = (schema as unknown as { _def: ZodDef })._def;
  if (!def) {
    return { type: 'string' };
  }

  const result = convertDef(def);

  if (def.description) {
    result.description = def.description as string;
  }

  return result;
}

function convertDef(def: ZodDef): JsonSchema {
  switch (def.typeName) {
    case 'ZodString':
      return convertZodString(def);
    case 'ZodNumber':
      return { type: 'number' };
    case 'ZodBoolean':
      return { type: 'boolean' };
    case 'ZodEnum':
      return {
        type: 'string',
        enum: (def.values as (string | number)[]),
      };
    case 'ZodObject':
      return convertZodObject(def);
    case 'ZodArray':
      return convertZodArray(def);
    case 'ZodOptional':
      return convertZodOptional(def);
    case 'ZodNullable':
      return convertZodNullable(def);
    case 'ZodLiteral':
      return convertZodLiteral(def);
    case 'ZodUnion':
      return convertZodUnion(def);
    case 'ZodEffects':
      return convertDef((def.schema as unknown as { _def: ZodDef })._def);
    case 'ZodDefault':
      return convertDef((def.innerType as unknown as { _def: ZodDef })._def);
    default:
      return { type: 'string' };
  }
}

function convertZodString(def: ZodDef): JsonSchema {
  const schema: JsonSchema = { type: 'string' };

  const checks = def.checks || [];
  for (const check of checks) {
    if (check.kind === 'min' && check.value != null) {
      schema.minLength = Number(check.value);
    }
    if (check.kind === 'max' && check.value != null) {
      schema.maxLength = Number(check.value);
    }
  }

  return schema;
}

function convertZodObject(def: ZodDef): JsonSchema {
  const shape = (def as unknown as { shape: () => Record<string, ZodTypeAny> }).shape();
  const properties: Record<string, JsonSchema> = {};
  const required: string[] = [];

  for (const [key, value] of Object.entries(shape)) {
    const childDef = (value as unknown as { _def: ZodDef })._def;

    if (childDef.typeName === 'ZodOptional') {
      properties[key] = convertZodOptional(childDef);
    } else if (childDef.typeName === 'ZodDefault') {
      const inner = (childDef.innerType as unknown as { _def: ZodDef })._def;
      properties[key] = convertDef(inner);
    } else {
      properties[key] = convertDef(childDef);
      required.push(key);
    }
  }

  const result: JsonSchema = {
    type: 'object',
    properties,
    additionalProperties: false,
  };

  if (required.length > 0) {
    result.required = required;
  }

  return result;
}

function convertZodArray(def: ZodDef): JsonSchema {
  const innerDef = (def.type as unknown as { _def: ZodDef })._def;
  return {
    type: 'array',
    items: convertDef(innerDef),
  };
}

function convertZodOptional(def: ZodDef): JsonSchema {
  const innerDef = (def.innerType as unknown as { _def: ZodDef })._def;
  return convertDef(innerDef);
}

function convertZodNullable(def: ZodDef): JsonSchema {
  const innerDef = (def.innerType as unknown as { _def: ZodDef })._def;
  const schema = convertDef(innerDef);
  schema.nullable = true;
  return schema;
}

function convertZodLiteral(def: ZodDef): JsonSchema {
  const value = def.value;
  if (typeof value === 'string') {
    return { type: 'string', enum: [value] };
  }
  if (typeof value === 'number') {
    return { type: 'number', enum: [value] };
  }
  if (typeof value === 'boolean') {
    return { type: 'boolean' };
  }
  return { type: 'string' };
}

function convertZodUnion(def: ZodDef): JsonSchema {
  const options = (def as unknown as { options: Map<string, ZodTypeAny> }).options;
  if (!options || options.size === 0) {
    return { type: 'string' };
  }

  const schemas: JsonSchema[] = [];
  for (const [, opt] of options) {
    const optDef = (opt as unknown as { _def: ZodDef })._def;
    schemas.push(convertDef(optDef));
  }

  return { anyOf: schemas };
}
