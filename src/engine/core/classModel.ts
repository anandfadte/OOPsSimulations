import type {
  ClassNode,
  MethodDefinition,
  PropertyDefinition,
} from '../types';

export interface ClassDefinitionInput {
  id: string;
  name: string;
  parentIds?: string[];
  properties?: Array<Omit<PropertyDefinition, 'definedIn'> & { definedIn?: string }>;
  methods?: Array<
    Omit<MethodDefinition, 'definedIn' | 'overridden'> & {
      definedIn?: string;
      overridden?: boolean;
    }
  >;
  roleLabel?: string;
  codeLineRange?: [number, number];
  inheritanceLine?: number;
}

/**
 * Computes topological inheritance level for every class in a hierarchy.
 * Root classes (no parents) are level 0; child level = max(parent.level) + 1.
 */
export function computeClassLevels(classes: ClassNode[]): ClassNode[] {
  const byId = new Map<string, ClassNode>(
    classes.map((c) => [c.id, { ...c, properties: [...c.properties], methods: [...c.methods] }])
  );
  const memo = new Map<string, number>();
  const visiting = new Set<string>();

  function resolveLevel(id: string): number {
    if (memo.has(id)) return memo.get(id)!;
    if (visiting.has(id)) {
      throw new Error(`Circular inheritance detected involving class "${id}"`);
    }
    const node = byId.get(id);
    if (!node) {
      throw new Error(`Unknown parent class referenced: "${id}"`);
    }
    if (node.parentIds.length === 0) {
      memo.set(id, 0);
      return 0;
    }
    visiting.add(id);
    const parentLevels = node.parentIds.map((pid) => resolveLevel(pid));
    visiting.delete(id);
    const level = Math.max(...parentLevels) + 1;
    memo.set(id, level);
    return level;
  }

  for (const node of byId.values()) {
    node.level = resolveLevel(node.id);
  }

  return Array.from(byId.values());
}

/**
 * Collects all method names defined in any ancestor of `classId`.
 */
function collectAncestorMethodNames(
  classId: string,
  byId: Map<string, ClassNode>,
  visited = new Set<string>()
): Set<string> {
  const names = new Set<string>();
  const node = byId.get(classId);
  if (!node) return names;

  for (const pid of node.parentIds) {
    if (visited.has(pid)) continue;
    visited.add(pid);
    const parent = byId.get(pid);
    if (!parent) continue;
    for (const m of parent.methods) {
      names.add(m.name);
    }
    for (const grandMethod of collectAncestorMethodNames(pid, byId, visited)) {
      names.add(grandMethod);
    }
  }

  return names;
}

/**
 * Builds a validated, level-computed ClassNode[] hierarchy and marks overridden methods.
 */
export function buildClassHierarchy(inputs: ClassDefinitionInput[]): ClassNode[] {
  const rawNodes: ClassNode[] = inputs.map((input) => ({
    id: input.id,
    name: input.name,
    parentIds: [...(input.parentIds ?? [])],
    level: 0,
    roleLabel: input.roleLabel,
    codeLineRange: input.codeLineRange,
    inheritanceLine: input.inheritanceLine,
    properties: (input.properties ?? []).map((p) => ({
      ...p,
      definedIn: p.definedIn ?? input.id,
    })),
    methods: (input.methods ?? []).map((m) => ({
      ...m,
      definedIn: m.definedIn ?? input.id,
      overridden: m.overridden ?? false,
    })),
  }));

  const leveledNodes = computeClassLevels(rawNodes);
  const byId = new Map(leveledNodes.map((n) => [n.id, n]));

  return leveledNodes.map((node) => {
    const ancestorMethods = collectAncestorMethodNames(node.id, byId);
    return {
      ...node,
      methods: node.methods.map((method) => ({
        ...method,
        definedIn: node.id,
        overridden: ancestorMethods.has(method.name),
      })),
    };
  });
}

/**
 * Adds a parent-child relationship cleanly and recomputes levels & override flags.
 */
export function addParentRelationship(
  classes: ClassNode[],
  parentId: string,
  childId: string
): ClassNode[] {
  const updated = classes.map((c) => {
    if (c.id !== childId) return c;
    if (c.parentIds.includes(parentId)) return c;
    return { ...c, parentIds: [...c.parentIds, parentId] };
  });

  const leveled = computeClassLevels(updated);
  const byId = new Map(leveled.map((n) => [n.id, n]));
  return leveled.map((node) => {
    const ancestorMethods = collectAncestorMethodNames(node.id, byId);
    return {
      ...node,
      methods: node.methods.map((m) => ({
        ...m,
        overridden: ancestorMethods.has(m.name),
      })),
    };
  });
}

/**
 * Updates a class method or property in place (e.g., demonstrating how changing
 * a parent class propagates to all children in Hierarchical inheritance).
 */
export function updateClassMethodOutput(
  classes: ClassNode[],
  classId: string,
  methodName: string,
  patch: Partial<MethodDefinition>
): ClassNode[] {
  return classes.map((c) => {
    if (c.id !== classId) return c;
    return {
      ...c,
      methods: c.methods.map((m) =>
        m.name === methodName ? { ...m, ...patch } : m
      ),
    };
  });
}

export function updateClassPropertyValue(
  classes: ClassNode[],
  classId: string,
  propertyName: string,
  value: string | number | boolean
): ClassNode[] {
  return classes.map((c) => {
    if (c.id !== classId) return c;
    return {
      ...c,
      properties: c.properties.map((p) =>
        p.name === propertyName ? { ...p, value } : p
      ),
    };
  });
}
