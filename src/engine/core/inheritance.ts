import type {
  ClassNode,
  InheritanceEdge,
  InheritanceType,
  MroComputationResult,
} from '../types';

/**
 * Extracts all directed parent -> child InheritanceEdge records from a class hierarchy.
 */
export function extractInheritanceEdges(
  classes: ClassNode[],
  inheritanceType: InheritanceType
): InheritanceEdge[] {
  const edges: InheritanceEdge[] = [];
  for (const child of classes) {
    for (const parentId of child.parentIds) {
      edges.push({
        parentId,
        childId: child.id,
        inheritanceType,
      });
    }
  }
  return edges;
}

/**
 * C3 Linearization merge step following Python's exact MRO specification:
 * Pick the first head of any list that does not appear in the tail of any other list.
 */
function c3Merge(sequences: string[][]): string[] | null {
  const result: string[] = [];
  const lists = sequences
    .map((seq) => [...seq])
    .filter((seq) => seq.length > 0);

  while (lists.length > 0) {
    let candidate: string | null = null;

    for (const seq of lists) {
      const head = seq[0];
      const inAnyTail = lists.some((other) => other.slice(1).includes(head));
      if (!inAnyTail) {
        candidate = head;
        break;
      }
    }

    if (candidate === null) {
      return null;
    }

    result.push(candidate);

    for (let i = lists.length - 1; i >= 0; i--) {
      if (lists[i][0] === candidate) {
        lists[i].shift();
      }
      if (lists[i].length === 0) {
        lists.splice(i, 1);
      }
    }
  }

  return result;
}

/**
 * Computes Python's C3 Method Resolution Order (MRO) for `classId`.
 * Guarantees no duplicate class entries in valid hierarchies (such as diamond D(B, C) -> [D, B, C, A]).
 */
export function computePythonMRO(
  classes: ClassNode[],
  classId: string
): MroComputationResult {
  const byId = new Map(classes.map((c) => [c.id, c]));
  const memo = new Map<string, string[]>();
  const visiting = new Set<string>();

  function linearize(id: string): string[] | null {
    if (memo.has(id)) return memo.get(id)!;
    if (visiting.has(id)) return null;

    const node = byId.get(id);
    if (!node) return null;

    if (node.parentIds.length === 0) {
      const baseOrder = [id];
      memo.set(id, baseOrder);
      return baseOrder;
    }

    visiting.add(id);
    const parentLinearizations: string[][] = [];
    for (const pid of node.parentIds) {
      const pMro = linearize(pid);
      if (!pMro) {
        visiting.delete(id);
        return null;
      }
      parentLinearizations.push(pMro);
    }
    visiting.delete(id);

    const merged = c3Merge([...parentLinearizations, [...node.parentIds]]);
    if (!merged) return null;

    const full = [id, ...merged];
    memo.set(id, full);
    return full;
  }

  const order = linearize(classId);
  if (!order) {
    return {
      order: [],
      valid: false,
      error: `Cannot create a consistent method resolution order (MRO) for class "${classId}"`,
    };
  }

  return { order, valid: true };
}

/**
 * Returns a map of classId -> Python MRO list for every class in the hierarchy.
 */
export function computeAllMROs(
  classes: ClassNode[]
): Record<string, MroComputationResult> {
  const result: Record<string, MroComputationResult> = {};
  for (const node of classes) {
    result[node.id] = computePythonMRO(classes, node.id);
  }
  return result;
}

/**
 * Returns all ancestor class IDs of `classId` in bottom-up MRO order (excluding `classId` itself).
 */
export function getAncestorIds(classes: ClassNode[], classId: string): string[] {
  const mro = computePythonMRO(classes, classId);
  if (!mro.valid) return [];
  return mro.order.slice(1);
}

/**
 * Returns direct child class IDs for a given parent class ID.
 */
export function getDirectChildIds(classes: ClassNode[], parentId: string): string[] {
  return classes
    .filter((c) => c.parentIds.includes(parentId))
    .map((c) => c.id);
}
