import type {
  ClassNode,
  ExecutionTrace,
  InheritanceEdge,
  InheritanceType,
  MethodResolutionResult,
  ResolvedMethod,
} from '../types';
import { computePythonMRO } from './inheritance';

/**
 * Resolves a method call on `targetClassId` using Python's C3 MRO.
 */
export function resolveMethodCall(
  classes: ClassNode[],
  targetClassId: string,
  methodName: string
): MethodResolutionResult {
  const byId = new Map(classes.map((c) => [c.id, c]));
  const mroResult = computePythonMRO(classes, targetClassId);
  if (!mroResult.valid) {
    return {
      found: false,
      method: null,
      sourceClassId: null,
      inherited: false,
      overridden: false,
      mro: [],
      checkedClassIds: [],
      superChainClassIds: [],
    };
  }

  const mro = mroResult.order;
  const checkedClassIds: string[] = [];
  let foundMethod: ResolvedMethod | null = null;
  let sourceClassId: string | null = null;
  const superChainClassIds: string[] = [];

  for (const clsId of mro) {
    checkedClassIds.push(clsId);
    const cls = byId.get(clsId);
    if (!cls) continue;
    const match = cls.methods.find((m) => m.name === methodName);
    if (match) {
      const inherited = clsId !== targetClassId;
      const ancestorMatches = mro
        .slice(mro.indexOf(clsId) + 1)
        .filter((aid) => byId.get(aid)?.methods.some((m) => m.name === methodName));

      foundMethod = {
        ...match,
        inherited,
        overriddenFrom: ancestorMatches[0],
      };
      sourceClassId = clsId;

      if (match.callsSuper) {
        superChainClassIds.push(clsId);
        for (const nextId of mro.slice(mro.indexOf(clsId) + 1)) {
          const nextCls = byId.get(nextId);
          const nextMatch = nextCls?.methods.find((m) => m.name === methodName);
          if (nextMatch) {
            superChainClassIds.push(nextId);
            if (!nextMatch.callsSuper) break;
          }
        }
      }
      break;
    }
  }

  return {
    found: foundMethod !== null,
    method: foundMethod,
    sourceClassId,
    inherited: sourceClassId !== null && sourceClassId !== targetClassId,
    overridden: foundMethod?.overridden ?? false,
    mro,
    checkedClassIds,
    superChainClassIds,
  };
}

/**
 * Generates sequential Class/Step Mode traces covering every class, inheritance edge,
 * inherited property, inherited method, and overridden method in the hierarchy.
 */
export function buildClassStepTraces(
  classes: ClassNode[],
  edges: InheritanceEdge[],
  inheritanceType: InheritanceType
): ExecutionTrace[] {
  const byId = new Map(classes.map((c) => [c.id, c]));
  const traces: ExecutionTrace[] = [];

  const sorted = [...classes].sort((a, b) => a.level - b.level);

  for (const cls of sorted) {
    const clsLines = cls.codeLineRange
      ? [cls.codeLineRange[0], cls.codeLineRange[1]]
      : [];

    if (cls.parentIds.length === 0) {
      const propNames = cls.properties.map((p) => p.name);
      const methodNames = cls.methods.map((m) => `${m.name}()`);
      traces.push({
        id: `step-class-${cls.id}`,
        phase: 'relationship',
        currentClassId: cls.id,
        methodName: cls.methods[0]?.name ?? '__init__',
        executionClassId: cls.id,
        sourceClassId: cls.id,
        inherited: false,
        overridden: false,
        stepDescription: `${cls.name} is a base (parent) class defining ${
          propNames.length ? propNames.join(', ') : 'no attributes'
        } and methods ${methodNames.length ? methodNames.join(', ') : 'none'}.`,
        propertiesAccessed: propNames,
        whyHappening:
          'Every inheritance hierarchy starts from a base class that holds shared properties and behaviors.',
        studentTakeaway: `${cls.name} does not inherit from another custom class here — child classes will reuse its attributes and methods.`,
        highlightedLines: clsLines,
      });
      continue;
    }

    const parentNames = cls.parentIds.map((pid) => byId.get(pid)?.name ?? pid);
    const mro = computePythonMRO(classes, cls.id).order;

    for (const pid of cls.parentIds) {
      const parent = byId.get(pid);
      if (!parent) continue;
      const edge = edges.find((e) => e.parentId === pid && e.childId === cls.id);
      const inheritedMethods = parent.methods.filter(
        (pm) => !cls.methods.some((cm) => cm.name === pm.name)
      );
      const overriddenMethods = cls.methods.filter((cm) =>
        parent.methods.some((pm) => pm.name === cm.name)
      );

      const inheritedMethodLabel =
        inheritedMethods.length > 0
          ? inheritedMethods.map((m) => `${m.name}()`).join(', ')
          : 'shared structure';

      traces.push({
        id: `step-edge-${pid}-${cls.id}`,
        phase: 'relationship',
        currentClassId: cls.id,
        methodName:
          inheritedMethods[0]?.name ??
          overriddenMethods[0]?.name ??
          cls.methods[0]?.name ??
          '__init__',
        executionClassId: cls.id,
        sourceClassId: pid,
        inherited: true,
        overridden: overriddenMethods.length > 0,
        activeEdge: edge
          ? { parentId: edge.parentId, childId: edge.childId }
          : { parentId: pid, childId: cls.id },
        mroSequence: mro,
        stepDescription: `${cls.name} inherits from ${parent.name}. ${cls.name} gains ${inheritedMethodLabel} from ${parent.name} without redefining ${
          inheritedMethods.length === 1 ? 'it' : 'them'
        }.`,
        propertiesAccessed: parent.properties.map((p) => p.name),
        whyHappening:
          cls.parentIds.length > 1
            ? `${cls.name} declares multiple parents (${parentNames.join(', ')}) in Python, so it receives members from each parent in MRO order.`
            : `In ${inheritanceType} inheritance, ${cls.name}(${parent.name}) creates a direct parent-to-child link.`,
        studentTakeaway: `Because ${cls.name} extends ${parent.name}, an object of ${cls.name} automatically has ${parent.name}'s attributes and methods.`,
        highlightedLines: cls.inheritanceLine
          ? [cls.inheritanceLine]
          : clsLines,
      });
    }

    // Highlight child-specific and overridden methods on this child class
    for (const method of cls.methods) {
      const mLines = method.codeLineRange
        ? Array.from(
            { length: method.codeLineRange[1] - method.codeLineRange[0] + 1 },
            (_, i) => method.codeLineRange![0] + i
          )
        : clsLines;

      if (method.overridden) {
        const res = resolveMethodCall(classes, cls.id, method.name);
        traces.push({
          id: `step-override-${cls.id}-${method.name}`,
          phase: 'relationship',
          currentClassId: cls.id,
          methodName: method.name,
          executionClassId: cls.id,
          sourceClassId: cls.id,
          inherited: false,
          overridden: true,
          mroSequence: mro,
          stepDescription: `${cls.name}.${method.name}() overrides the version inherited from ${
            res.method?.overriddenFrom
              ? byId.get(res.method.overriddenFrom)?.name ?? res.method.overriddenFrom
              : 'its parent'
          }.`,
          propertiesAccessed: method.accessesProperties ?? [],
          whyHappening:
            'A child class can customize or replace a parent method by defining a method with the exact same name.',
          studentTakeaway: `When ${method.name}() is called on a ${cls.name} object, Python runs ${cls.name}'s version instead of the parent's.`,
          highlightedLines: mLines,
        });
      } else {
        traces.push({
          id: `step-own-${cls.id}-${method.name}`,
          phase: 'relationship',
          currentClassId: cls.id,
          methodName: method.name,
          executionClassId: cls.id,
          sourceClassId: cls.id,
          inherited: false,
          overridden: false,
          mroSequence: mro,
          stepDescription: `${cls.name} defines its own specialized method ${method.name}() (${method.description}).`,
          propertiesAccessed: method.accessesProperties ?? [],
          whyHappening:
            'Child classes do not just copy parents — they extend them with specialized behavior.',
          studentTakeaway: `${method.name}() belongs only to ${cls.name} (and any subclasses of ${cls.name}), not to its parent ${parentNames.join(', ')}.`,
          highlightedLines: mLines,
        });
      }
    }
  }

  return traces;
}

/**
 * Generates sequential Execution Mode traces for creating an object of `targetClassId`
 * and calling `methodName` on it — including MRO lookup steps, super() cooperation,
 * and final execution.
 */
export function buildMethodExecutionTraces(
  classes: ClassNode[],
  edges: InheritanceEdge[],
  targetClassId: string,
  objectName: string,
  methodName: string
): ExecutionTrace[] {
  const byId = new Map(classes.map((c) => [c.id, c]));
  const targetClass = byId.get(targetClassId);
  if (!targetClass) return [];

  const resolution = resolveMethodCall(classes, targetClassId, methodName);
  const mro = resolution.mro;
  const traces: ExecutionTrace[] = [];

  // Step 1: Object Instantiation
  const allAccessibleProps = new Set<string>();
  for (const cid of mro) {
    byId.get(cid)?.properties.forEach((p) => allAccessibleProps.add(p.name));
  }

  traces.push({
    id: `exec-init-${targetClassId}-${objectName}`,
    phase: 'instantiate',
    currentClassId: targetClassId,
    methodName: '__init__',
    executionClassId: targetClassId,
    sourceClassId: targetClassId,
    inherited: false,
    overridden: false,
    mroSequence: mro,
    targetObjectName: objectName,
    stepDescription: `Created object ${objectName} = ${targetClass.name}(). It can access attributes (${Array.from(
      allAccessibleProps
    ).join(', ')}) and methods across MRO: ${mro
      .map((id) => byId.get(id)?.name ?? id)
      .join(' → ')}.`,
    propertiesAccessed: Array.from(allAccessibleProps),
    whyHappening: `Instantiating ${targetClass.name} allocates an object whose class pointer links it to ${targetClass.name} and its entire inheritance chain.`,
    studentTakeaway: `${objectName} does not duplicate parent code; it uses Python's MRO to look up inherited attributes and methods on demand.`,
    highlightedLines: targetClass.inheritanceLine
      ? [targetClass.inheritanceLine]
      : targetClass.codeLineRange
      ? [targetClass.codeLineRange[0]]
      : [],
  });

  if (!resolution.found || !resolution.sourceClassId || !resolution.method) {
    return traces;
  }

  // Step 2..k: Walk each class checked during MRO lookup
  resolution.checkedClassIds.forEach((checkedId, idx) => {
    const checkedCls = byId.get(checkedId);
    if (!checkedCls) return;
    const isHit = checkedId === resolution.sourceClassId;
    const prevId = idx > 0 ? resolution.checkedClassIds[idx - 1] : null;
    const activeEdge =
      prevId &&
      edges.find(
        (e) =>
          (e.childId === prevId && e.parentId === checkedId) ||
          (e.childId === targetClassId && e.parentId === checkedId)
      );

    if (!isHit) {
      traces.push({
        id: `exec-lookup-miss-${checkedId}-${methodName}`,
        phase: 'lookup',
        currentClassId: checkedId,
        methodName,
        executionClassId: targetClassId,
        sourceClassId: resolution.sourceClassId!,
        inherited: true,
        overridden: false,
        activeEdge: activeEdge
          ? { parentId: activeEdge.parentId, childId: activeEdge.childId }
          : undefined,
        mroSequence: mro,
        mroIndex: idx,
        targetObjectName: objectName,
        stepDescription: `Lookup ${objectName}.${methodName}(): checked ${checkedCls.name} (MRO step ${
          idx + 1
        }/${mro.length}) — not defined here, continuing up MRO.`,
        propertiesAccessed: [],
        whyHappening: `Python searches classes strictly in C3 Method Resolution Order (${mro
          .map((id) => byId.get(id)?.name ?? id)
          .join(' → ')}) until it finds ${methodName}().`,
        studentTakeaway: `Because ${checkedCls.name} does not define ${methodName}(), Python automatically moves to the next class in the MRO.`,
        highlightedLines: checkedCls.codeLineRange
          ? [checkedCls.codeLineRange[0]]
          : [],
      });
    } else {
      const mLines = resolution.method!.codeLineRange
        ? Array.from(
            {
              length:
                resolution.method!.codeLineRange[1] -
                resolution.method!.codeLineRange[0] +
                1,
            },
            (_, i) => resolution.method!.codeLineRange![0] + i
          )
        : [];

      const inherited = checkedId !== targetClassId;
      traces.push({
        id: `exec-lookup-hit-${checkedId}-${methodName}`,
        phase: 'lookup',
        currentClassId: checkedId,
        methodName,
        executionClassId: targetClassId,
        sourceClassId: checkedId,
        inherited,
        overridden: resolution.overridden,
        activeEdge: activeEdge
          ? { parentId: activeEdge.parentId, childId: activeEdge.childId }
          : undefined,
        mroSequence: mro,
        mroIndex: idx,
        targetObjectName: objectName,
        stepDescription: inherited
          ? `Found ${methodName}() in parent class ${checkedCls.name} (MRO step ${
              idx + 1
            }/${mro.length})! Inherited by ${targetClass.name}.`
          : resolution.overridden
          ? `Found overridden ${methodName}() directly in ${checkedCls.name} (MRO step 1) — shadows parent version.`
          : `Found locally defined ${methodName}() directly in ${checkedCls.name} (MRO step 1).`,
        propertiesAccessed: resolution.method!.accessesProperties ?? [],
        whyHappening: inherited
          ? `Python stopped searching as soon as it found ${methodName}() in ${checkedCls.name}.`
          : `${targetClass.name} defines ${methodName}() itself, so lookup finishes at the very first MRO entry.`,
        studentTakeaway: inherited
          ? `${objectName}.${methodName}() is an INHERITED method owned by ${checkedCls.name}.`
          : resolution.overridden
          ? `${targetClass.name} OVERRODE ${methodName}(), replacing the inherited version from ${
              resolution.method?.overriddenFrom
                ? byId.get(resolution.method.overriddenFrom)?.name ??
                  resolution.method.overriddenFrom
                : 'its parent'
            }.`
          : `${methodName}() is a LOCAL method defined on ${targetClass.name}.`,
        highlightedLines: mLines,
      });
    }
  });

  // If method uses super() (e.g., Hybrid Diamond D -> B -> C -> A), trace cooperative super() calls
  if (resolution.superChainClassIds.length > 1) {
    resolution.superChainClassIds.forEach((clsId, idx) => {
      if (idx === 0) return;
      const cls = byId.get(clsId);
      const prevCls = byId.get(resolution.superChainClassIds[idx - 1]);
      if (!cls || !prevCls) return;
      const clsMethod = cls.methods.find((m) => m.name === methodName);
      const mLines = clsMethod?.codeLineRange
        ? Array.from(
            {
              length:
                clsMethod.codeLineRange[1] - clsMethod.codeLineRange[0] + 1,
            },
            (_, i) => clsMethod.codeLineRange![0] + i
          )
        : [];
      const mroPos = mro.indexOf(clsId);

      traces.push({
        id: `exec-super-${clsId}-${methodName}`,
        phase: 'super_delegate',
        currentClassId: clsId,
        methodName,
        executionClassId: targetClassId,
        sourceClassId: clsId,
        inherited: clsId !== targetClassId,
        overridden: clsMethod?.overridden ?? false,
        mroSequence: mro,
        mroIndex: mroPos >= 0 ? mroPos : undefined,
        targetObjectName: objectName,
        isSuperCall: true,
        output: clsMethod?.output,
        stepDescription: `${prevCls.name} calls super().${methodName}() → Python delegates to the NEXT class in ${targetClass.name}'s MRO: ${cls.name}!`,
        propertiesAccessed: clsMethod?.accessesProperties ?? [],
        whyHappening: `super() does NOT simply mean "my direct parent"; it means "the next class after ${prevCls.name} in ${targetClass.name}'s C3 MRO".`,
        studentTakeaway:
          clsId === mro[mro.length - 1]
            ? `Notice ${cls.name} is reached ONCE via cooperative super() — Python's MRO prevents calling ${cls.name} twice in a diamond!`
            : `Even though ${cls.name} is a sibling of ${prevCls.name}, super() routes ${prevCls.name} -> ${cls.name} before reaching the shared base class.`,
        highlightedLines: mLines,
      });
    });
  }

  // Final Step: Execution summary
  const sourceCls = byId.get(resolution.sourceClassId)!;
  const mLines = resolution.method.codeLineRange
    ? Array.from(
        {
          length:
            resolution.method.codeLineRange[1] -
            resolution.method.codeLineRange[0] +
            1,
        },
        (_, i) => resolution.method!.codeLineRange![0] + i
      )
    : [];

  traces.push({
    id: `exec-run-${resolution.sourceClassId}-${methodName}`,
    phase: 'execute',
    currentClassId: resolution.sourceClassId,
    methodName,
    executionClassId: targetClassId,
    sourceClassId: resolution.sourceClassId,
    inherited: resolution.inherited,
    overridden: resolution.overridden,
    mroSequence: mro,
    mroIndex: mro.indexOf(resolution.sourceClassId),
    targetObjectName: objectName,
    output: resolution.method.output ?? `${objectName}.${methodName}() executed`,
    stepDescription: `Executed ${objectName}.${methodName}() using implementation from ${sourceCls.name}. ${
      resolution.method.output ? `Output: "${resolution.method.output}"` : ''
    }`,
    propertiesAccessed: resolution.method.accessesProperties ?? [],
    whyHappening: `${objectName} passed itself (self) to ${sourceCls.name}.${methodName}(), accessing ${
      resolution.method.accessesProperties?.length
        ? resolution.method.accessesProperties.join(', ')
        : 'instance state'
    }.`,
    studentTakeaway: resolution.inherited
      ? `${targetClass.name} successfully reused ${sourceCls.name}'s ${methodName}() method via inheritance.`
      : `${targetClass.name} executed its own ${
          resolution.overridden ? 'overridden ' : ''
        }${methodName}() method.`,
    highlightedLines: mLines,
  });

  return traces;
}
