import { buildClassHierarchy } from '../engine/core/classModel';
import type { ExampleScenario } from '../engine/types';

export const hierarchicalInheritanceCode = `class Animal:
    kingdom = "Animalia"

    def eat(self):
        return "Eating fresh food from Animal.eat()."

    def sleep(self):
        return "Sleeping peacefully."


class Dog(Animal):
    sound = "Woof!"

    def bark(self):
        return f"Dog says {self.sound}"


class Cat(Animal):
    sound = "Meow!"

    def meow(self):
        return f"Cat says {self.sound}"


class Cow(Animal):
    sound = "Moo!"

    def moo(self):
        return f"Cow says {self.sound}"


dog = Dog()
cat = Cat()
cow = Cow()
print(dog.eat(), cat.eat(), cow.eat())`;

export const hierarchicalModifiedParentCode = `class Animal:
    kingdom = "Animalia (Updated)"

    def eat(self):
        return "Eating organic treats (updated in Animal!)."

    def sleep(self):
        return "Sleeping peacefully."


class Dog(Animal):
    sound = "Woof!"

    def bark(self):
        return f"Dog says {self.sound}"


class Cat(Animal):
    sound = "Meow!"

    def meow(self):
        return f"Cat says {self.sound}"


class Cow(Animal):
    sound = "Moo!"

    def moo(self):
        return f"Cow says {self.sound}"


dog = Dog()
cat = Cat()
cow = Cow()
print(dog.eat(), cat.eat(), cow.eat())`;

export const hierarchicalInheritanceExample: ExampleScenario = {
  type: 'hierarchical',
  title: 'Hierarchical Inheritance',
  subtitle: 'Multiple Children ← One Shared Parent',
  summary:
    'Multiple sibling child classes (Dog, Cat, Cow) inherit from one shared parent class (Animal). Shared logic lives in one place, while each child keeps its own specialization.',
  realWorldAnalogy:
    'A school template or parent Animal class defines eat() and sleep() once. Dogs, Cats, and Cows all share those behaviors — and updating Animal immediately updates all three!',
  learningObjectives: [
    'See how one parent class (Animal) serves multiple independent child classes (Dog, Cat, Cow).',
    'Inspect objects of different sibling classes and compare shared vs specialized members.',
    'Modify Animal.eat() interactively to see every child inherit the updated behavior automatically.',
  ],
  defaultObjectClassId: 'Cat',
  defaultObjectName: 'cat',
  defaultMethodName: 'eat',
  languageNote:
    'Hierarchical inheritance avoids duplicating common code across sibling classes. Sibling classes do NOT inherit from each other — Dog cannot call Cat.meow().',
  pythonCode: hierarchicalInheritanceCode,
  modifiedParentCode: hierarchicalModifiedParentCode,
  classes: buildClassHierarchy([
    {
      id: 'Animal',
      name: 'Animal',
      roleLabel: 'Shared Parent',
      codeLineRange: [1, 8],
      properties: [{ name: 'kingdom', value: 'Animalia' }],
      methods: [
        {
          name: 'eat',
          description: 'Shared eating behavior inherited by Dog, Cat, and Cow',
          output: 'Eating fresh food from Animal.eat().',
          accessesProperties: ['kingdom'],
          codeLineRange: [4, 5],
        },
        {
          name: 'sleep',
          description: 'Shared resting behavior',
          output: 'Sleeping peacefully.',
          accessesProperties: [],
          codeLineRange: [7, 8],
        },
      ],
    },
    {
      id: 'Dog',
      name: 'Dog',
      parentIds: ['Animal'],
      roleLabel: 'Child 1',
      codeLineRange: [11, 15],
      inheritanceLine: 11,
      properties: [{ name: 'sound', value: 'Woof!' }],
      methods: [
        {
          name: 'bark',
          description: 'Dog-specific sound',
          output: 'Dog says Woof!',
          accessesProperties: ['sound'],
          codeLineRange: [14, 15],
        },
      ],
    },
    {
      id: 'Cat',
      name: 'Cat',
      parentIds: ['Animal'],
      roleLabel: 'Child 2',
      codeLineRange: [18, 22],
      inheritanceLine: 18,
      properties: [{ name: 'sound', value: 'Meow!' }],
      methods: [
        {
          name: 'meow',
          description: 'Cat-specific sound',
          output: 'Cat says Meow!',
          accessesProperties: ['sound'],
          codeLineRange: [21, 22],
        },
      ],
    },
    {
      id: 'Cow',
      name: 'Cow',
      parentIds: ['Animal'],
      roleLabel: 'Child 3',
      codeLineRange: [25, 29],
      inheritanceLine: 25,
      properties: [{ name: 'sound', value: 'Moo!' }],
      methods: [
        {
          name: 'moo',
          description: 'Cow-specific sound',
          output: 'Cow says Moo!',
          accessesProperties: ['sound'],
          codeLineRange: [28, 29],
        },
      ],
    },
  ]),
};
