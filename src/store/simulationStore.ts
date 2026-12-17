import { create } from 'zustand';
import {
  computeClassLevels,
  updateClassMethodOutput,
  updateClassPropertyValue,
} from '../engine/core/classModel';
import {
  computeAllMROs,
  extractInheritanceEdges,
} from '../engine/core/inheritance';
import {
  buildClassStepTraces,
  buildMethodExecutionTraces,
} from '../engine/core/methodResolution';
import { createObjectInstance } from '../engine/core/objectFactory';
import type {
  ClassNode,
  ExecutionTrace,
  InheritanceEdge,
  InheritanceType,
  MroComputationResult,
  ObjectInstance,
  TimeScaleMode,
} from '../engine/types';
import { INHERITANCE_EXAMPLES } from '../examples';
import {
  hierarchicalInheritanceCode,
  hierarchicalModifiedParentCode,
} from '../examples/hierarchicalInheritance';
import {
  multipleInheritanceCode,
  multipleInheritanceSwappedCode,
} from '../examples/multipleInheritance';

export interface SimulationState {
  selectedType: InheritanceType;
  timeScale: TimeScaleMode;
  classes: ClassNode[];
  edges: InheritanceEdge[];
  mroByClass: Record<string, MroComputationResult>;
  pythonCode: string;
  parentModified: boolean;
  swappedParents: boolean;
  instantiatedObjects: ObjectInstance[];
  activeObjectId: string;
  selectedClassId: string;
  selectedMethodName: string;
  inspectMode: 'all' | 'properties' | 'methods';
  traces: ExecutionTrace[];
  currentStepIndex: number;
  isPlaying: boolean;
  speed: number;
  showInheritanceChain: boolean;
  showMro: boolean;
  expandedNodeIds: string[];
  theme: 'light' | 'dark';

  // Actions
  selectType: (type: InheritanceType) => void;
  setTimeScale: (mode: TimeScaleMode) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  stepForward: () => void;
  stepBackward: () => void;
  jumpToStep: (index: number) => void;
  reset: () => void;
  setSpeed: (speed: number) => void;
  selectClass: (classId: string) => void;
  createObject: (classId: string, variableName?: string) => void;
  selectObject: (objectId: string) => void;
  executeMethod: (methodName: string, autoPlay?: boolean) => void;
  setInspectMode: (mode: 'all' | 'properties' | 'methods') => void;
  toggleInheritanceChain: () => void;
  toggleMro: () => void;
  toggleNodeExpanded: (classId: string) => void;
  toggleParentModification: () => void;
  toggleSwapParents: () => void;
  toggleTheme: () => void;
}

function buildScenarioState(
  type: InheritanceType,
  timeScale: TimeScaleMode,
  options?: { parentModified?: boolean; swappedParents?: boolean }
) {
  const example = INHERITANCE_EXAMPLES[type];
  let classes = example.classes.map((c) => ({
    ...c,
    parentIds: [...c.parentIds],
    properties: c.properties.map((p) => ({ ...p })),
    methods: c.methods.map((m) => ({ ...m })),
  }));
  let pythonCode = example.pythonCode;

  if (type === 'hierarchical' && options?.parentModified) {
    classes = updateClassPropertyValue(
      classes,
      'Animal',
      'kingdom',
      'Animalia (Updated)'
    );
    classes = updateClassMethodOutput(classes, 'Animal', 'eat', {
      output: 'Eating organic treats (updated in Animal!).',
      description: 'Updated feeding behavior shared by Dog, Cat, and Cow',
    });
    pythonCode = hierarchicalModifiedParentCode;
  } else if (type === 'hierarchical') {
    pythonCode = hierarchicalInheritanceCode;
  }

  if (type === 'multiple' && options?.swappedParents) {
    classes = classes.map((c) =>
      c.id === 'Child' ? { ...c, parentIds: ['Mother', 'Father'] } : c
    );
    classes = computeClassLevels(classes);
    pythonCode = multipleInheritanceSwappedCode;
  } else if (type === 'multiple') {
    pythonCode = multipleInheritanceCode;
  }

  const edges = extractInheritanceEdges(classes, type);
  const mroByClass = computeAllMROs(classes);

  const defaultObj = createObjectInstance(
    classes,
    example.defaultObjectClassId,
    example.defaultObjectName
  );
  const instantiatedObjects = [defaultObj];

  // For hierarchical, also seed sibling examples if helpful, or keep focused on default + user created
  const traces =
    timeScale === 'step'
      ? buildClassStepTraces(classes, edges, type)
      : buildMethodExecutionTraces(
          classes,
          edges,
          defaultObj.classId,
          defaultObj.variableName,
          example.defaultMethodName
        );

  return {
    classes,
    edges,
    mroByClass,
    pythonCode,
    instantiatedObjects,
    activeObjectId: defaultObj.id,
    selectedClassId: example.defaultObjectClassId,
    selectedMethodName: example.defaultMethodName,
    traces,
    expandedNodeIds: classes.map((c) => c.id),
    showMro: type === 'multiple' || type === 'hybrid',
  };
}

function recomputeTraces(
  timeScale: TimeScaleMode,
  type: InheritanceType,
  classes: ClassNode[],
  edges: InheritanceEdge[],
  activeObj: ObjectInstance,
  methodName: string
): ExecutionTrace[] {
  if (timeScale === 'step') {
    return buildClassStepTraces(classes, edges, type);
  }
  return buildMethodExecutionTraces(
    classes,
    edges,
    activeObj.classId,
    activeObj.variableName,
    methodName
  );
}

const initialScenario = buildScenarioState('single', 'step');

export const useSimulationStore = create<SimulationState>((set, get) => ({
  selectedType: 'single',
  timeScale: 'step',
  parentModified: false,
  swappedParents: false,
  inspectMode: 'all',
  currentStepIndex: 0,
  isPlaying: false,
  speed: 1,
  showInheritanceChain: true,
  theme: 'light',
  ...initialScenario,

  selectType: (type) => {
    const { timeScale } = get();
    const next = buildScenarioState(type, timeScale, {
      parentModified: false,
      swappedParents: false,
    });
    set({
      selectedType: type,
      parentModified: false,
      swappedParents: false,
      currentStepIndex: 0,
      isPlaying: false,
      ...next,
    });
  },

  setTimeScale: (mode) => {
    const {
      selectedType,
      classes,
      edges,
      instantiatedObjects,
      activeObjectId,
      selectedMethodName,
    } = get();
    const activeObj =
      instantiatedObjects.find((o) => o.id === activeObjectId) ??
      instantiatedObjects[0];
    const traces = recomputeTraces(
      mode,
      selectedType,
      classes,
      edges,
      activeObj,
      selectedMethodName
    );
    set({
      timeScale: mode,
      traces,
      currentStepIndex: 0,
      isPlaying: false,
    });
  },

  play: () => {
    const { currentStepIndex, traces } = get();
    if (currentStepIndex >= traces.length - 1) {
      set({ currentStepIndex: 0, isPlaying: true });
    } else {
      set({ isPlaying: true });
    }
  },

  pause: () => set({ isPlaying: false }),

  togglePlay: () => {
    const { isPlaying, play, pause } = get();
    if (isPlaying) pause();
    else play();
  },

  stepForward: () => {
    const { currentStepIndex, traces, classes } = get();
    if (currentStepIndex < traces.length - 1) {
      const nextIndex = currentStepIndex + 1;
      const trace = traces[nextIndex];
      const nextSelectedClass = classes.some((c) => c.id === trace.currentClassId)
        ? trace.currentClassId
        : get().selectedClassId;
      set({
        currentStepIndex: nextIndex,
        selectedClassId: nextSelectedClass,
      });
    } else {
      set({ isPlaying: false });
    }
  },

  stepBackward: () => {
    const { currentStepIndex, traces, classes } = get();
    if (currentStepIndex > 0) {
      const prevIndex = currentStepIndex - 1;
      const trace = traces[prevIndex];
      const nextSelectedClass = classes.some((c) => c.id === trace.currentClassId)
        ? trace.currentClassId
        : get().selectedClassId;
      set({
        currentStepIndex: prevIndex,
        selectedClassId: nextSelectedClass,
        isPlaying: false,
      });
    }
  },

  jumpToStep: (index) => {
    const { traces, classes } = get();
    const clamped = Math.max(0, Math.min(index, traces.length - 1));
    const trace = traces[clamped];
    set({
      currentStepIndex: clamped,
      isPlaying: false,
      selectedClassId:
        trace && classes.some((c) => c.id === trace.currentClassId)
          ? trace.currentClassId
          : get().selectedClassId,
    });
  },

  reset: () => {
    const { traces, classes } = get();
    const first = traces[0];
    set({
      currentStepIndex: 0,
      isPlaying: false,
      selectedClassId:
        first && classes.some((c) => c.id === first.currentClassId)
          ? first.currentClassId
          : get().selectedClassId,
    });
  },

  setSpeed: (speed) => set({ speed }),

  selectClass: (classId) => {
    const { classes } = get();
    if (!classes.some((c) => c.id === classId)) return;
    set({ selectedClassId: classId });
  },

  createObject: (classId, customVarName) => {
    const {
      classes,
      edges,
      instantiatedObjects,
      timeScale,
      selectedType,
      selectedMethodName,
    } = get();
    const existingCount = instantiatedObjects.filter(
      (o) => o.classId === classId
    ).length;
    const baseName = classId.toLowerCase();
    const varName =
      customVarName?.trim() ||
      (existingCount === 0 ? baseName : `${baseName}_${existingCount + 1}`);
    const newId = `obj-${classId}-${Date.now()}-${existingCount}`;
    const newObj = createObjectInstance(classes, classId, varName, newId);

    // Ensure selectedMethodName exists on the newly created object
    const validMethod = newObj.methods.some(
      (m) => m.name === selectedMethodName
    )
      ? selectedMethodName
      : newObj.methods[0]?.name ?? selectedMethodName;

    const nextMode: TimeScaleMode =
      timeScale === 'step' ? 'execution' : timeScale;

    const traces = recomputeTraces(
      nextMode,
      selectedType,
      classes,
      edges,
      newObj,
      validMethod
    );

    set({
      timeScale: nextMode,
      instantiatedObjects: [...instantiatedObjects, newObj],
      activeObjectId: newObj.id,
      selectedClassId: classId,
      selectedMethodName: validMethod,
      traces,
      currentStepIndex: 0,
      isPlaying: false,
    });
  },

  selectObject: (objectId) => {
    const {
      instantiatedObjects,
      classes,
      edges,
      timeScale,
      selectedType,
      selectedMethodName,
    } = get();
    const obj = instantiatedObjects.find((o) => o.id === objectId);
    if (!obj) return;

    const validMethod = obj.methods.some((m) => m.name === selectedMethodName)
      ? selectedMethodName
      : obj.methods[0]?.name ?? selectedMethodName;

    const traces = recomputeTraces(
      timeScale,
      selectedType,
      classes,
      edges,
      obj,
      validMethod
    );

    set({
      activeObjectId: obj.id,
      selectedClassId: obj.classId,
      selectedMethodName: validMethod,
      traces,
      currentStepIndex: 0,
      isPlaying: false,
    });
  },

  executeMethod: (methodName, autoPlay = true) => {
    const {
      classes,
      edges,
      instantiatedObjects,
      activeObjectId,
      timeScale,
    } = get();
    const activeObj =
      instantiatedObjects.find((o) => o.id === activeObjectId) ??
      instantiatedObjects[0];
    if (!activeObj) return;

    const nextMode: TimeScaleMode =
      timeScale === 'step' ? 'execution' : timeScale;

    const traces = buildMethodExecutionTraces(
      classes,
      edges,
      activeObj.classId,
      activeObj.variableName,
      methodName
    );

    set({
      timeScale: nextMode,
      selectedMethodName: methodName,
      traces,
      currentStepIndex: 0,
      isPlaying: autoPlay,
    });
  },

  setInspectMode: (mode) => set({ inspectMode: mode }),

  toggleInheritanceChain: () =>
    set((s) => ({ showInheritanceChain: !s.showInheritanceChain })),

  toggleMro: () => set((s) => ({ showMro: !s.showMro })),

  toggleNodeExpanded: (classId) =>
    set((s) => ({
      expandedNodeIds: s.expandedNodeIds.includes(classId)
        ? s.expandedNodeIds.filter((id) => id !== classId)
        : [...s.expandedNodeIds, classId],
    })),

  toggleParentModification: () => {
    const { selectedType, parentModified, timeScale, swappedParents } = get();
    if (selectedType !== 'hierarchical') return;
    const nextModified = !parentModified;
    const rebuilt = buildScenarioState('hierarchical', timeScale, {
      parentModified: nextModified,
      swappedParents,
    });
    // Preserve any extra child objects created by the student, re-resolving them against updated classes!
    const existingObjects = get().instantiatedObjects.map((obj) =>
      createObjectInstance(
        rebuilt.classes,
        obj.classId,
        obj.variableName,
        obj.id
      )
    );
    const activeObj =
      existingObjects.find((o) => o.id === get().activeObjectId) ??
      existingObjects[0];
    const traces = recomputeTraces(
      timeScale,
      'hierarchical',
      rebuilt.classes,
      rebuilt.edges,
      activeObj,
      get().selectedMethodName
    );

    set({
      ...rebuilt,
      parentModified: nextModified,
      instantiatedObjects: existingObjects,
      activeObjectId: activeObj.id,
      traces,
      currentStepIndex: 0,
      isPlaying: false,
    });
  },

  toggleSwapParents: () => {
    const { selectedType, swappedParents, timeScale, parentModified } = get();
    if (selectedType !== 'multiple') return;
    const nextSwapped = !swappedParents;
    const rebuilt = buildScenarioState('multiple', timeScale, {
      parentModified,
      swappedParents: nextSwapped,
    });
    set({
      ...rebuilt,
      swappedParents: nextSwapped,
      currentStepIndex: 0,
      isPlaying: false,
    });
  },

  toggleTheme: () =>
    set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
}));
