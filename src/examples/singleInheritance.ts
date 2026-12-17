import { buildClassHierarchy } from '../engine/core/classModel';
import type { ExampleScenario } from '../engine/types';

export const singleInheritanceCode = `class Animal:
    species = "Mammal"

    def __init__(self, name="Buddy"):
        self.name = name

    def eat(self):
        return f"{self.name} is eating food."

    def speak(self):
        return f"{self.name} makes a sound."


class Dog(Animal):
    breed = "Golden Retriever"

    def speak(self):  # overrides Animal.speak()
        return f"{self.name} says: Woof!"

    def bark(self):
        return f"{self.name} ({self.breed}) barks loudly!"


dog = Dog("Buddy")
print(dog.eat())   # Inherited from Animal
print(dog.bark())  # Defined in Dog`;

export const singleInheritanceExample: ExampleScenario = {
  type: 'single',
  title: 'Single Inheritance',
  subtitle: 'One Child Class ← One Parent Class',
  summary:
    'A single child class (Dog) inherits attributes and methods directly from one parent class (Animal), while adding or overriding its own behavior.',
  realWorldAnalogy:
    'Every Dog is an Animal. Instead of rewriting eat() and name for every animal species, Dog inherits them from Animal and only adds Dog-specific traits like breed and bark().',
  learningObjectives: [
    'Identify the parent (base) class Animal and child (derived) class Dog.',
    'See how Dog automatically inherits species, name, and eat() without duplicating code.',
    'Distinguish inherited methods (eat) from overridden (speak) and child-only methods (bark).',
  ],
  defaultObjectClassId: 'Dog',
  defaultObjectName: 'dog',
  defaultMethodName: 'eat',
  languageNote:
    'Single inheritance works similarly across Python, Java, C++, and C#. In Python, you specify the parent inside parentheses: class Dog(Animal):',
  pythonCode: singleInheritanceCode,
  classes: buildClassHierarchy([
    {
      id: 'Animal',
      name: 'Animal',
      roleLabel: 'Parent Class',
      codeLineRange: [1, 11],
      properties: [
        { name: 'species', value: 'Mammal' },
        { name: 'name', value: 'Buddy' },
      ],
      methods: [
        {
          name: 'eat',
          description: 'Shared feeding behavior for any animal',
          output: 'Buddy is eating food.',
          accessesProperties: ['name'],
          codeLineRange: [7, 8],
        },
        {
          name: 'speak',
          description: 'Generic animal sound',
          output: 'Buddy makes a sound.',
          accessesProperties: ['name'],
          codeLineRange: [10, 11],
        },
      ],
    },
    {
      id: 'Dog',
      name: 'Dog',
      parentIds: ['Animal'],
      roleLabel: 'Child Class',
      codeLineRange: [14, 21],
      inheritanceLine: 14,
      properties: [{ name: 'breed', value: 'Golden Retriever' }],
      methods: [
        {
          name: 'speak',
          description: 'Custom dog sound replacing Animal.speak()',
          output: 'Buddy says: Woof!',
          accessesProperties: ['name'],
          codeLineRange: [17, 18],
        },
        {
          name: 'bark',
          description: 'Dog-specific barking action',
          output: 'Buddy (Golden Retriever) barks loudly!',
          accessesProperties: ['name', 'breed'],
          codeLineRange: [20, 21],
        },
      ],
    },
  ]),
};
