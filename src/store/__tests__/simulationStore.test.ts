import { beforeEach, describe, expect, it } from 'vitest';
import { INHERITANCE_ORDER } from '../../examples';
import { useSimulationStore } from '../simulationStore';

describe('Simulation Store Synchronization', () => {
  beforeEach(() => {
    useSimulationStore.getState().selectType('single');
    useSimulationStore.getState().setTimeScale('step');
  });

  it('Resets simulation state cleanly when switching across all 5 inheritance types', () => {
    const store = useSimulationStore.getState();
    store.stepForward();
    expect(useSimulationStore.getState().currentStepIndex).toBe(1);

    for (const type of INHERITANCE_ORDER) {
      useSimulationStore.getState().selectType(type);
      const state = useSimulationStore.getState();
      expect(state.selectedType).toBe(type);
      expect(state.currentStepIndex).toBe(0);
      expect(state.isPlaying).toBe(false);
      expect(state.traces.length).toBeGreaterThan(0);
      expect(
        state.classes.some((c) => c.id === state.traces[0].currentClassId)
      ).toBe(true);
    }
  });

  it('Step forward/backward stay synchronized with traces and selectedClassId', () => {
    useSimulationStore.getState().selectType('multilevel');
    const total = useSimulationStore.getState().traces.length;
    expect(total).toBeGreaterThan(2);

    useSimulationStore.getState().stepForward();
    let state = useSimulationStore.getState();
    expect(state.currentStepIndex).toBe(1);
    expect(state.selectedClassId).toBe(state.traces[1].currentClassId);

    useSimulationStore.getState().stepBackward();
    state = useSimulationStore.getState();
    expect(state.currentStepIndex).toBe(0);
    expect(state.selectedClassId).toBe(state.traces[0].currentClassId);
  });

  it('Hierarchical parent modification updates all child objects', () => {
    useSimulationStore.getState().selectType('hierarchical');
    useSimulationStore.getState().createObject('Dog', 'my_dog');
    useSimulationStore.getState().createObject('Cow', 'my_cow');

    useSimulationStore.getState().toggleParentModification();
    const state = useSimulationStore.getState();
    expect(state.parentModified).toBe(true);
    for (const obj of state.instantiatedObjects) {
      const eatMethod = obj.methods.find((m) => m.name === 'eat');
      expect(eatMethod?.output).toContain('updated in Animal');
    }
  });

  it('Multiple inheritance parent swap flips MRO winner between Father and Mother', () => {
    useSimulationStore.getState().selectType('multiple');
    let state = useSimulationStore.getState();
    expect(state.mroByClass['Child'].order).toEqual(['Child', 'Father', 'Mother']);

    state.toggleSwapParents();
    state = useSimulationStore.getState();
    expect(state.mroByClass['Child'].order).toEqual(['Child', 'Mother', 'Father']);
  });
});
