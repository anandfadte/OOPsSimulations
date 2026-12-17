import type {
  ClassNode,
  ObjectInstance,
  ResolvedMethod,
  ResolvedProperty,
} from '../types';
import { computePythonMRO } from './inheritance';

/**
 * Resolves all accessible properties on `classId`, ordered from base classes down to `classId`
 * so child overrides take precedence while preserving `definedIn` provenance.
 */
export function resolveClassProperties(
  classes: ClassNode[],
  classId: string
): ResolvedProperty[] {
  const byId = new Map(classes.map((c) => [c.id, c]));
  const mro = computePythonMRO(classes, classId);
  if (!mro.valid) return [];

  // Reverse MRO so base attributes come first, then child attributes override if same name
  const reversed = [...mro.order].reverse();
  const propMap = new Map<string, ResolvedProperty>();

  for (const cid of reversed) {
    const cls = byId.get(cid);
    if (!cls) continue;
    for (const prop of cls.properties) {
      const existing = propMap.get(prop.name);
      propMap.set(prop.name, {
        ...prop,
        inherited: cid !== classId,
        overridden: existing !== undefined,
      });
    }
  }

  return Array.from(propMap.values());
}

/**
 * Resolves all accessible methods on `classId` according to Python's C3 MRO.
 * The first class in MRO defining a method name wins; any ancestor definition is tracked as `overriddenFrom`.
 */
export function resolveClassMethods(
  classes: ClassNode[],
  classId: string
): ResolvedMethod[] {
  const byId = new Map(classes.map((c) => [c.id, c]));
  const mro = computePythonMRO(classes, classId);
  if (!mro.valid) return [];

  const winnerMap = new Map<string, ResolvedMethod>();

  for (let i = 0; i < mro.order.length; i++) {
    const cid = mro.order[i];
    const cls = byId.get(cid);
    if (!cls) continue;

    for (const method of cls.methods) {
      if (!winnerMap.has(method.name)) {
        // Check if any class later in MRO also defines this method
        let overriddenFrom: string | undefined;
        for (let j = i + 1; j < mro.order.length; j++) {
          const ancestor = byId.get(mro.order[j]);
          if (ancestor?.methods.some((am) => am.name === method.name)) {
            overriddenFrom = ancestor.id;
            break;
          }
        }

        winnerMap.set(method.name, {
          ...method,
          inherited: cid !== classId,
          overridden: overriddenFrom !== undefined || method.overridden,
          overriddenFrom,
        });
      }
    }
  }

  return Array.from(winnerMap.values());
}

/**
 * Creates a simulated object instance of `classId` with all resolved inherited + local
 * properties, methods, and Python C3 MRO.
 */
export function createObjectInstance(
  classes: ClassNode[],
  classId: string,
  variableName: string,
  customId?: string
): ObjectInstance {
  const cls = classes.find((c) => c.id === classId);
  if (!cls) {
    throw new Error(`Cannot instantiate unknown class "${classId}"`);
  }

  const mroResult = computePythonMRO(classes, classId);
  const properties = resolveClassProperties(classes, classId);
  const methods = resolveClassMethods(classes, classId);

  return {
    id: customId ?? `obj-${classId}-${variableName}`,
    variableName,
    classId: cls.id,
    className: cls.name,
    properties,
    methods,
    mro: mroResult.valid ? mroResult.order : [cls.id],
  };
}
