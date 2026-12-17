export type InheritanceType =
  | 'single'
  | 'multilevel'
  | 'hierarchical'
  | 'multiple'
  | 'hybrid';

export type TimeScaleMode = 'step' | 'execution' | 'explore';

export interface PropertyDefinition {
  name: string;
  value: string | number | boolean;
  definedIn: string;
}

export interface MethodDefinition {
  name: string;
  description: string;
  definedIn: string;
  overridden: boolean;
  /** Optional simulated return / console output when executed */
  output?: string;
  /** Properties read or mutated by this method */
  accessesProperties?: string[];
  /** Whether this method calls super() to cooperate with MRO */
  callsSuper?: boolean;
  /** 1-based line numbers in the Python code example */
  codeLineRange?: [number, number];
}

export interface ClassNode {
  id: string;
  name: string;
  properties: PropertyDefinition[];
  methods: MethodDefinition[];
  parentIds: string[];
  level: number;
  /** Optional subtitle / role label for classroom clarity */
  roleLabel?: string;
  /** 1-based line range for this class definition in Python code */
  codeLineRange?: [number, number];
  /** 1-based line number of the `class Child(Parent):` header */
  inheritanceLine?: number;
}

export interface InheritanceEdge {
  parentId: string;
  childId: string;
  inheritanceType: string;
}

export type TracePhase =
  | 'relationship'
  | 'instantiate'
  | 'lookup'
  | 'super_delegate'
  | 'execute';

export interface ExecutionTrace {
  currentClassId: string;
  methodName: string;
  executionClassId: string;
  sourceClassId: string;
  inherited: boolean;
  stepDescription: string;
  propertiesAccessed: string[];
  /** Extended synchronized visualization metadata */
  id: string;
  phase: TracePhase;
  overridden: boolean;
  activeEdge?: { parentId: string; childId: string };
  mroSequence?: string[];
  mroIndex?: number;
  targetObjectName?: string;
  output?: string;
  whyHappening: string;
  studentTakeaway: string;
  highlightedLines: number[];
  isSuperCall?: boolean;
}

export interface ResolvedProperty extends PropertyDefinition {
  inherited: boolean;
  overridden: boolean;
}

export interface ResolvedMethod extends MethodDefinition {
  inherited: boolean;
  overriddenFrom?: string;
}

export interface ObjectInstance {
  id: string;
  variableName: string;
  classId: string;
  className: string;
  properties: ResolvedProperty[];
  methods: ResolvedMethod[];
  mro: string[];
}

export interface MethodResolutionResult {
  found: boolean;
  method: ResolvedMethod | null;
  sourceClassId: string | null;
  inherited: boolean;
  overridden: boolean;
  mro: string[];
  checkedClassIds: string[];
  superChainClassIds: string[];
}

export interface MroComputationResult {
  order: string[];
  valid: boolean;
  error?: string;
}

export interface ExampleScenario {
  type: InheritanceType;
  title: string;
  subtitle: string;
  summary: string;
  realWorldAnalogy: string;
  learningObjectives: string[];
  defaultObjectClassId: string;
  defaultObjectName: string;
  defaultMethodName: string;
  classes: ClassNode[];
  pythonCode: string;
  /** Optional variant when user modifies parent class in hierarchical mode */
  modifiedParentCode?: string;
  /** Key insight note about Python vs other languages */
  languageNote: string;
}
