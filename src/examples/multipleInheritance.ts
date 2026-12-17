import { buildClassHierarchy } from '../engine/core/classModel';
import type { ExampleScenario } from '../engine/types';

export const multipleInheritanceCode = `class Father:
    eye_color = "Brown"

    def coding(self):
        return "Father teaches Python programming."

    def talent(self):
        return "Father's talent: Playing Chess."


class Mother:
    hair_color = "Black"

    def gardening(self):
        return "Mother teaches urban gardening."

    def talent(self):
        return "Mother's talent: Classical Piano."


class Child(Father, Mother):
    hobby = "Robotics"

    def introduce(self):
        return f"Child has {self.eye_color} eyes and loves {self.hobby}."


alex = Child()
print(alex.coding())     # From Father
print(alex.gardening())  # From Mother
print(alex.talent())     # MRO picks Father.talent() first!`;

export const multipleInheritanceSwappedCode = `class Father:
    eye_color = "Brown"

    def coding(self):
        return "Father teaches Python programming."

    def talent(self):
        return "Father's talent: Playing Chess."


class Mother:
    hair_color = "Black"

    def gardening(self):
        return "Mother teaches urban gardening."

    def talent(self):
        return "Mother's talent: Classical Piano."


class Child(Mother, Father):
    hobby = "Robotics"

    def introduce(self):
        return f"Child has {self.eye_color} eyes and loves {self.hobby}."


alex = Child()
print(alex.coding())     # From Father
print(alex.gardening())  # From Mother
print(alex.talent())     # MRO now picks Mother.talent() first!`;

export const multipleInheritanceExample: ExampleScenario = {
  type: 'multiple',
  title: 'Multiple Inheritance',
  subtitle: 'One Child ← Multiple Parent Classes (MRO)',
  summary:
    'One child class (Child) inherits from two parent classes (Father and Mother). When both parents define a method with the same name (talent), Python resolves the conflict using Method Resolution Order (MRO).',
  realWorldAnalogy:
    'A child learns coding from Father and gardening from Mother. If both parents have a method named talent(), Python checks the parents strictly in left-to-right declaration order: Child → Father → Mother.',
  learningObjectives: [
    'See how Child(Father, Mother) inherits methods and properties from both parents.',
    'Observe Python’s C3 MRO resolve the talent() name collision by picking the first parent in the list.',
    'Understand why Python supports multiple class inheritance via C3 MRO, whereas Java and C# forbid multiple class inheritance.',
  ],
  defaultObjectClassId: 'Child',
  defaultObjectName: 'alex',
  defaultMethodName: 'talent',
  languageNote:
    'Important: Not all languages support multiple inheritance of classes! Java and C# disallow extending multiple classes (they use interfaces instead), while Python supports it natively with deterministic C3 MRO.',
  pythonCode: multipleInheritanceCode,
  classes: buildClassHierarchy([
    {
      id: 'Father',
      name: 'Father',
      roleLabel: 'Parent 1 (Listed First)',
      codeLineRange: [1, 8],
      properties: [{ name: 'eye_color', value: 'Brown' }],
      methods: [
        {
          name: 'coding',
          description: 'Inherited skill from Father',
          output: 'Father teaches Python programming.',
          accessesProperties: [],
          codeLineRange: [4, 5],
        },
        {
          name: 'talent',
          description: 'Father’s talent (conflicts with Mother.talent)',
          output: "Father's talent: Playing Chess.",
          accessesProperties: [],
          codeLineRange: [7, 8],
        },
      ],
    },
    {
      id: 'Mother',
      name: 'Mother',
      roleLabel: 'Parent 2 (Listed Second)',
      codeLineRange: [11, 18],
      properties: [{ name: 'hair_color', value: 'Black' }],
      methods: [
        {
          name: 'gardening',
          description: 'Inherited skill from Mother',
          output: 'Mother teaches urban gardening.',
          accessesProperties: [],
          codeLineRange: [14, 15],
        },
        {
          name: 'talent',
          description: 'Mother’s talent (conflicts with Father.talent)',
          output: "Mother's talent: Classical Piano.",
          accessesProperties: [],
          codeLineRange: [17, 18],
        },
      ],
    },
    {
      id: 'Child',
      name: 'Child',
      parentIds: ['Father', 'Mother'],
      roleLabel: 'Child Class',
      codeLineRange: [21, 25],
      inheritanceLine: 21,
      properties: [{ name: 'hobby', value: 'Robotics' }],
      methods: [
        {
          name: 'introduce',
          description: 'Combines inherited eye_color with Child hobby',
          output: 'Child has Brown eyes and loves Robotics.',
          accessesProperties: ['eye_color', 'hobby'],
          codeLineRange: [24, 25],
        },
      ],
    },
  ]),
};
