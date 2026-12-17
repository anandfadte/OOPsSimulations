import { buildClassHierarchy } from '../engine/core/classModel';
import type { ExampleScenario } from '../engine/types';

export const multilevelInheritanceCode = `class LivingBeing:
    alive = True

    def breathe(self):
        return "Breathing oxygen to stay alive."


class Animal(LivingBeing):
    species = "Canis familiaris"

    def eat(self):
        return "Eating food for energy."

    def describe(self):
        return "I am an Animal."


class Dog(Animal):
    breed = "Labrador"

    def describe(self):  # overrides Animal.describe()
        return f"I am a {self.breed} Dog (alive={self.alive})."

    def bark(self):
        return "Woof! Woof!"


puppy = Dog()
print(puppy.breathe())   # Inherited from LivingBeing (2 levels up)
print(puppy.describe())  # Overridden in Dog`;

export const multilevelInheritanceExample: ExampleScenario = {
  type: 'multilevel',
  title: 'Multilevel Inheritance',
  subtitle: 'Grandparent → Parent → Child Chain',
  summary:
    'Inheritance forms a vertical chain across three or more levels: LivingBeing → Animal → Dog. The bottom child inherits from every ancestor above it.',
  realWorldAnalogy:
    'Think of biological taxonomy or family generations: a Dog is an Animal, and an Animal is a LivingBeing. Therefore a Dog inherits breathing from LivingBeing and eating from Animal.',
  learningObjectives: [
    'Trace how properties and methods flow down a multi-step chain (LivingBeing → Animal → Dog).',
    'Observe Python walking up each level during method lookup (Dog → Animal → LivingBeing).',
    'Understand how an override at level 2 (Dog.describe) intercepts calls before reaching level 1.',
  ],
  defaultObjectClassId: 'Dog',
  defaultObjectName: 'puppy',
  defaultMethodName: 'breathe',
  languageNote:
    'Multilevel chains are supported in Python, Java, C++, and C#. Calling puppy.breathe() searches Dog, then Animal, then LivingBeing.',
  pythonCode: multilevelInheritanceCode,
  classes: buildClassHierarchy([
    {
      id: 'LivingBeing',
      name: 'LivingBeing',
      roleLabel: 'Grandparent (Level 0)',
      codeLineRange: [1, 5],
      properties: [{ name: 'alive', value: true }],
      methods: [
        {
          name: 'breathe',
          description: 'Core life function shared by all living beings',
          output: 'Breathing oxygen to stay alive.',
          accessesProperties: ['alive'],
          codeLineRange: [4, 5],
        },
      ],
    },
    {
      id: 'Animal',
      name: 'Animal',
      parentIds: ['LivingBeing'],
      roleLabel: 'Parent (Level 1)',
      codeLineRange: [8, 15],
      inheritanceLine: 8,
      properties: [{ name: 'species', value: 'Canis familiaris' }],
      methods: [
        {
          name: 'eat',
          description: 'Animal feeding behavior',
          output: 'Eating food for energy.',
          accessesProperties: ['species'],
          codeLineRange: [11, 12],
        },
        {
          name: 'describe',
          description: 'General animal description',
          output: 'I am an Animal.',
          accessesProperties: ['species'],
          codeLineRange: [14, 15],
        },
      ],
    },
    {
      id: 'Dog',
      name: 'Dog',
      parentIds: ['Animal'],
      roleLabel: 'Child (Level 2)',
      codeLineRange: [18, 25],
      inheritanceLine: 18,
      properties: [{ name: 'breed', value: 'Labrador' }],
      methods: [
        {
          name: 'describe',
          description: 'Specialized Dog description using inherited alive property',
          output: 'I am a Labrador Dog (alive=True).',
          accessesProperties: ['breed', 'alive'],
          codeLineRange: [21, 22],
        },
        {
          name: 'bark',
          description: 'Dog-only barking behavior',
          output: 'Woof! Woof!',
          accessesProperties: [],
          codeLineRange: [24, 25],
        },
      ],
    },
  ]),
};
