import type { InheritanceType } from '../engine/types';

export interface ComparisonRow {
  type: InheritanceType;
  label: string;
  shape: string;
  parentsPerChild: string;
  mroComplexity: string;
  pythonSyntax: string;
  example: string;
  whenToUse: string;
}

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    type: 'single',
    label: 'Single',
    shape: '1 Parent → 1 Child',
    parentsPerChild: '1',
    mroComplexity: 'Linear: [Child, Parent]',
    pythonSyntax: 'class Dog(Animal):',
    example: 'Animal → Dog',
    whenToUse: 'Specializing one general class into a specific type.',
  },
  {
    type: 'multilevel',
    label: 'Multilevel',
    shape: 'Grandparent → Parent → Child',
    parentsPerChild: '1 per level (3+ levels)',
    mroComplexity: 'Linear chain bottom-up',
    pythonSyntax: 'class Animal(LivingBeing): ... class Dog(Animal):',
    example: 'LivingBeing → Animal → Dog',
    whenToUse: 'Refining concepts step by step from broad to specific.',
  },
  {
    type: 'hierarchical',
    label: 'Hierarchical',
    shape: '1 Parent → Many Children',
    parentsPerChild: '1 (shared parent)',
    mroComplexity: 'Independent [Child_i, Parent]',
    pythonSyntax: 'class Dog(Animal): ... class Cat(Animal):',
    example: 'Animal → Dog, Cat, Cow',
    whenToUse: 'Sharing common logic across several distinct sibling classes.',
  },
  {
    type: 'multiple',
    label: 'Multiple',
    shape: 'Many Parents → 1 Child',
    parentsPerChild: '2 or more',
    mroComplexity: 'C3 MRO (left-to-right priority)',
    pythonSyntax: 'class Child(Father, Mother):',
    example: 'Father + Mother → Child',
    whenToUse: 'Combining orthogonal capabilities/mixins into one class (Python).',
  },
  {
    type: 'hybrid',
    label: 'Hybrid',
    shape: 'Diamond / Mixed Shapes',
    parentsPerChild: 'Mixed (1 and 2+)',
    mroComplexity: 'C3 MRO deduplicates shared ancestor',
    pythonSyntax: 'class B(A): ... class C(A): ... class D(B, C):',
    example: 'A → (B, C) → D',
    whenToUse: 'Modeling converging hierarchies safely with cooperative super().',
  },
];

export interface CommonMistakeItem {
  id: string;
  title: string;
  misconception: string;
  reality: string;
  relatedType: InheritanceType;
}

export const COMMON_MISTAKES: CommonMistakeItem[] = [
  {
    id: 'copy-paste',
    title: 'Thinking inheritance copies parent code into the child',
    misconception:
      'Students often imagine Python physically pastes Animal’s methods inside Dog at runtime.',
    reality:
      'Child objects reference their class and follow the MRO chain at lookup time. Updating Animal immediately changes inherited behavior for Dog, Cat, and Cow.',
    relatedType: 'hierarchical',
  },
  {
    id: 'all-languages',
    title: 'Assuming Java, C#, and Python handle multiple inheritance identically',
    misconception:
      '“Every OOP language lets a class inherit from two parent classes.”',
    reality:
      'Python supports multiple class inheritance using C3 MRO. Java and C# allow only single class inheritance (using interfaces for multiple contracts), and C++ uses different rules.',
    relatedType: 'multiple',
  },
  {
    id: 'super-direct-parent',
    title: 'Thinking super() always means “call my direct parent”',
    misconception:
      'In a diamond (D → B, C → A), students expect B’s super() to jump straight to A, calling A twice.',
    reality:
      'In Python, super() calls the NEXT class in the runtime object’s MRO! For D, MRO is [D, B, C, A], so B’s super() delegates to sibling C first, and A runs only once.',
    relatedType: 'hybrid',
  },
  {
    id: 'sibling-sharing',
    title: 'Expecting sibling classes to share each other’s methods',
    misconception:
      'In Hierarchical inheritance (Animal → Dog, Cat), thinking Dog can access Cat.meow().',
    reality:
      'Inheritance flows strictly downward from parent to child — never sideways between siblings.',
    relatedType: 'hierarchical',
  },
  {
    id: 'override-breaks-parent',
    title: 'Believing overriding a method deletes or mutates the parent’s method',
    misconception:
      'Thinking Dog.speak() overwrites Animal.speak() for Animal objects too.',
    reality:
      'Animal.speak() remains intact. Overriding only shadows the parent method when called on Dog (or subclasses of Dog).',
    relatedType: 'single',
  },
];

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topic: InheritanceType;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    topic: 'single',
    question:
      'In Single Inheritance (class Dog(Animal):), what happens when you call dog.eat() if eat() is only defined in Animal?',
    options: [
      'Python raises an AttributeError because Dog did not define eat().',
      'Python finds and executes Animal.eat() through inheritance.',
      'Dog copies eat() permanently so Animal no longer owns it.',
      'Dog overrides eat() automatically with an empty method.',
    ],
    correctIndex: 1,
    explanation:
      'Python checks Dog first, does not find eat(), then follows the inheritance edge to Animal and executes Animal.eat() on the dog object.',
  },
  {
    id: 'q2',
    topic: 'multilevel',
    question:
      'In LivingBeing → Animal → Dog, which lookup order does Python follow when calling puppy.breathe()?',
    options: [
      'LivingBeing → Animal → Dog',
      'Animal → LivingBeing → Dog',
      'Dog → Animal → LivingBeing',
      'Dog → LivingBeing (skipping Animal)',
    ],
    correctIndex: 2,
    explanation:
      'Method lookup always starts at the object’s actual class (Dog) and walks upward through Animal to LivingBeing.',
  },
  {
    id: 'q3',
    topic: 'hierarchical',
    question:
      'In Hierarchical Inheritance (Animal → Dog, Cat, Cow), if you update Animal.eat(), what happens?',
    options: [
      'Only Animal objects see the change.',
      'Only the first child class (Dog) sees the change.',
      'Dog, Cat, and Cow all inherit the updated eat() unless they overrode it.',
      'Python refuses to run until you update Dog, Cat, and Cow manually.',
    ],
    correctIndex: 2,
    explanation:
      'All child classes reference the shared parent Animal dynamically, so updating an inherited parent method affects every non-overriding child.',
  },
  {
    id: 'q4',
    topic: 'multiple',
    question:
      'Given class Child(Father, Mother): where both Father and Mother define talent(), which one runs for Child().talent() in Python?',
    options: [
      'Mother.talent() because it was defined later in the file.',
      'Father.talent() because Father appears first left-to-right in Child(Father, Mother).',
      'Python raises an ambiguity error and refuses to choose.',
      'Both Father.talent() and Mother.talent() run automatically.',
    ],
    correctIndex: 1,
    explanation:
      'Python’s MRO for Child(Father, Mother) is [Child, Father, Mother]. Because Father precedes Mother, Father.talent() wins.',
  },
  {
    id: 'q5',
    topic: 'hybrid',
    question:
      'In the diamond hierarchy A → B, A → C, and D(B, C), what is Python’s C3 Method Resolution Order (D.__mro__)?',
    options: [
      '[D, B, A, C, A]',
      '[D, A, B, C]',
      '[D, B, C, A]',
      '[A, B, C, D]',
    ],
    correctIndex: 2,
    explanation:
      'C3 Linearization preserves local parent order (B before C) and visits the shared base class A only once after both B and C: [D, B, C, A].',
  },
];

export const GLOSSARY_TOOLTIPS: Record<string, string> = {
  ParentClass:
    'Also called base class or superclass. Defines shared attributes and methods that child classes can inherit.',
  ChildClass:
    'Also called derived class or subclass. Inherits from one or more parent classes and can add or override members.',
  Inheritance:
    'A mechanism where a class acquires properties and methods from another class, promoting reuse and hierarchy modeling.',
  MethodOverriding:
    'Redefining a method in a child class using the same name as a parent method to customize behavior.',
  MRO: 'Method Resolution Order: Python’s deterministic C3 linearization sequence for searching classes during method or attribute lookup.',
  Super:
    'super() delegates to the next class in the current object’s MRO, enabling safe cooperative calls in diamond hierarchies.',
  DiamondProblem:
    'Ambiguity when class D inherits from B and C, both of which inherit from A. Python solves it cleanly via C3 MRO.',
};
