import { describe, expect, it } from 'vitest';
import {
  buildClassHierarchy,
  updateClassMethodOutput,
} from '../core/classModel';
import {
  computePythonMRO,
  extractInheritanceEdges,
} from '../core/inheritance';
import {
  buildClassStepTraces,
  buildMethodExecutionTraces,
  resolveMethodCall,
} from '../core/methodResolution';
import { createObjectInstance } from '../core/objectFactory';
import { INHERITANCE_EXAMPLES } from '../../examples';

describe('OOP Inheritance Simulation Engine', () => {
  it('Single Inheritance: Dog inherits Animal properties & methods and overrides speak()', () => {
    const ex = INHERITANCE_EXAMPLES.single;
    const edges = extractInheritanceEdges(ex.classes, 'single');
    expect(edges).toEqual([
      { parentId: 'Animal', childId: 'Dog', inheritanceType: 'single' },
    ]);

    const dogObj = createObjectInstance(ex.classes, 'Dog', 'dog');
    const eatRes = resolveMethodCall(ex.classes, 'Dog', 'eat');
    expect(eatRes.found).toBe(true);
    expect(eatRes.sourceClassId).toBe('Animal');
    expect(eatRes.inherited).toBe(true);

    const speakRes = resolveMethodCall(ex.classes, 'Dog', 'speak');
    expect(speakRes.sourceClassId).toBe('Dog');
    expect(speakRes.inherited).toBe(false);
    expect(speakRes.overridden).toBe(true);

    const barkRes = resolveMethodCall(ex.classes, 'Dog', 'bark');
    expect(barkRes.sourceClassId).toBe('Dog');
    expect(barkRes.overridden).toBe(false);

    expect(dogObj.properties.map((p) => p.name)).toEqual(
      expect.arrayContaining(['species', 'name', 'breed'])
    );
  });

  it('Multilevel Inheritance: Dog resolves LivingBeing.breathe() across 3 levels', () => {
    const ex = INHERITANCE_EXAMPLES.multilevel;
    const mro = computePythonMRO(ex.classes, 'Dog');
    expect(mro.valid).toBe(true);
    expect(mro.order).toEqual(['Dog', 'Animal', 'LivingBeing']);

    const breatheRes = resolveMethodCall(ex.classes, 'Dog', 'breathe');
    expect(breatheRes.sourceClassId).toBe('LivingBeing');
    expect(breatheRes.inherited).toBe(true);
    expect(breatheRes.checkedClassIds).toEqual(['Dog', 'Animal', 'LivingBeing']);

    const describeRes = resolveMethodCall(ex.classes, 'Dog', 'describe');
    expect(describeRes.sourceClassId).toBe('Dog');
    expect(describeRes.overridden).toBe(true);
  });

  it('Hierarchical Inheritance: Animal has 3 children and parent changes affect all children', () => {
    const ex = INHERITANCE_EXAMPLES.hierarchical;
    const edges = extractInheritanceEdges(ex.classes, 'hierarchical');
    expect(edges).toHaveLength(3);
    expect(edges.map((e) => e.childId).sort()).toEqual(['Cat', 'Cow', 'Dog']);

    const updated = updateClassMethodOutput(ex.classes, 'Animal', 'eat', {
      output: 'Updated parent eat()',
    });
    for (const childId of ['Dog', 'Cat', 'Cow']) {
      const res = resolveMethodCall(updated, childId, 'eat');
      expect(res.sourceClassId).toBe('Animal');
      expect(res.method?.output).toBe('Updated parent eat()');
    }
  });

  it('Multiple Inheritance: Python C3 MRO resolves Father.talent() before Mother.talent()', () => {
    const ex = INHERITANCE_EXAMPLES.multiple;
    const mro = computePythonMRO(ex.classes, 'Child');
    expect(mro.valid).toBe(true);
    expect(mro.order).toEqual(['Child', 'Father', 'Mother']);

    const talentRes = resolveMethodCall(ex.classes, 'Child', 'talent');
    expect(talentRes.sourceClassId).toBe('Father');
    expect(talentRes.inherited).toBe(true);

    const gardeningRes = resolveMethodCall(ex.classes, 'Child', 'gardening');
    expect(gardeningRes.sourceClassId).toBe('Mother');
    expect(gardeningRes.checkedClassIds).toEqual(['Child', 'Father', 'Mother']);
  });

  it('Hybrid Diamond Inheritance: C3 MRO [D, B, C, A] deduplicates A and runs cooperative super()', () => {
    const ex = INHERITANCE_EXAMPLES.hybrid;
    const mro = computePythonMRO(ex.classes, 'D');
    expect(mro.valid).toBe(true);
    expect(mro.order).toEqual(['D', 'B', 'C', 'A']);
    // Ensure A appears only once
    expect(mro.order.filter((id) => id === 'A')).toHaveLength(1);

    const actionRes = resolveMethodCall(ex.classes, 'D', 'action');
    expect(actionRes.superChainClassIds).toEqual(['D', 'B', 'C', 'A']);

    const traces = buildMethodExecutionTraces(
      ex.classes,
      extractInheritanceEdges(ex.classes, 'hybrid'),
      'D',
      'device',
      'action'
    );
    expect(traces.some((t) => t.phase === 'super_delegate' && t.sourceClassId === 'C')).toBe(
      true
    );
    expect(traces.some((t) => t.phase === 'super_delegate' && t.sourceClassId === 'A')).toBe(
      true
    );
  });

  it('Rejects inconsistent MRO hierarchies cleanly', () => {
    const invalid = buildClassHierarchy([
      { id: 'X', name: 'X' },
      { id: 'Y', name: 'Y' },
      { id: 'A', name: 'A', parentIds: ['X', 'Y'] },
      { id: 'B', name: 'B', parentIds: ['Y', 'X'] },
      { id: 'C', name: 'C', parentIds: ['A', 'B'] },
    ]);
    const res = computePythonMRO(invalid, 'C');
    expect(res.valid).toBe(false);
    expect(res.error).toContain('Cannot create a consistent');
  });

  it('Class/Step traces cover every class and edge for all 5 inheritance types', () => {
    for (const [type, example] of Object.entries(INHERITANCE_EXAMPLES)) {
      const edges = extractInheritanceEdges(
        example.classes,
        example.type
      );
      const traces = buildClassStepTraces(example.classes, edges, example.type);
      expect(traces.length, `traces for ${type}`).toBeGreaterThan(0);

      for (const edge of edges) {
        expect(
          traces.some(
            (t) =>
              t.activeEdge?.parentId === edge.parentId &&
              t.activeEdge?.childId === edge.childId
          ),
          `Missing edge animation for ${type}: ${edge.parentId}->${edge.childId}`
        ).toBe(true);
      }
    }
  });
});
