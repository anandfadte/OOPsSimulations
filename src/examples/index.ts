import type { ExampleScenario, InheritanceType } from '../engine/types';
import { singleInheritanceExample } from './singleInheritance';
import { multilevelInheritanceExample } from './multilevelInheritance';
import { hierarchicalInheritanceExample } from './hierarchicalInheritance';
import { multipleInheritanceExample } from './multipleInheritance';
import { hybridInheritanceExample } from './hybridInheritance';

export const INHERITANCE_EXAMPLES: Record<InheritanceType, ExampleScenario> = {
  single: singleInheritanceExample,
  multilevel: multilevelInheritanceExample,
  hierarchical: hierarchicalInheritanceExample,
  multiple: multipleInheritanceExample,
  hybrid: hybridInheritanceExample,
};

export const INHERITANCE_ORDER: InheritanceType[] = [
  'single',
  'multilevel',
  'hierarchical',
  'multiple',
  'hybrid',
];
