import { buildClassHierarchy } from '../engine/core/classModel';
import type { ExampleScenario } from '../engine/types';

export const hybridInheritanceCode = `class A:  # Base Device
    power_source = "AC Mains"

    def action(self):
        return ["A.action(): Base power initialized"]


class B(A):  # Scanner (Hierarchical branch 1)
    scan_dpi = 1200

    def action(self):
        return ["B.action(): Scanning"] + super().action()

    def scan(self):
        return f"Scanning at {self.scan_dpi} DPI."


class C(A):  # Printer (Hierarchical branch 2)
    print_mode = "Color"

    def action(self):
        return ["C.action(): Printing"] + super().action()

    def print_page(self):
        return f"Printing in {self.print_mode} mode."


class D(B, C):  # All-in-One (Multiple inheritance merges diamond)
    model = "SmartHub-400"

    def action(self):
        return ["D.action(): Start"] + super().action()


device = D()
print([cls.__name__ for cls in D.__mro__])  # ['D', 'B', 'C', 'A', 'object']
print(device.action())  # A.action() runs ONLY ONCE!`;

export const hybridInheritanceExample: ExampleScenario = {
  type: 'hybrid',
  title: 'Hybrid Inheritance (Diamond)',
  subtitle: 'Hierarchical + Multiple Inheritance with C3 MRO',
  summary:
    'Combines hierarchical inheritance (A → B and A → C) with multiple inheritance (B + C → D) to form a diamond. Python’s C3 MRO linearizes D as [D, B, C, A], preventing duplicate visits to A.',
  realWorldAnalogy:
    'Think of an All-in-One Office Machine (D) that is both a Scanner (B) and a Printer (C), where both inherit from Base Device (A). Cooperative super() ensures Base Device (A) initializes once, not twice!',
  learningObjectives: [
    'Recognize the Diamond Problem: D inherits from A through two paths (via B and via C).',
    'Verify Python’s C3 MRO order [D, B, C, A] has no duplicate classes.',
    'Trace how super() delegates cooperatively along the MRO: D → B → C → A.',
  ],
  defaultObjectClassId: 'D',
  defaultObjectName: 'device',
  defaultMethodName: 'action',
  languageNote:
    'In C++, diamond inheritance without virtual base classes duplicates A. In Python, C3 linearization guarantees A appears once in D.__mro__ and super() follows MRO across siblings (B → C → A).',
  pythonCode: hybridInheritanceCode,
  classes: buildClassHierarchy([
    {
      id: 'A',
      name: 'A',
      roleLabel: 'Top Base (Device)',
      codeLineRange: [1, 5],
      properties: [{ name: 'power_source', value: 'AC Mains' }],
      methods: [
        {
          name: 'action',
          description: 'Base initialization shared by all branches',
          output: 'A.action(): Base power initialized',
          accessesProperties: ['power_source'],
          codeLineRange: [4, 5],
        },
      ],
    },
    {
      id: 'B',
      name: 'B',
      parentIds: ['A'],
      roleLabel: 'Left Branch (Scanner)',
      codeLineRange: [8, 15],
      inheritanceLine: 8,
      properties: [{ name: 'scan_dpi', value: 1200 }],
      methods: [
        {
          name: 'action',
          description: 'Scanner step + cooperative super().action()',
          output: 'B.action(): Scanning → ...',
          accessesProperties: ['scan_dpi'],
          callsSuper: true,
          codeLineRange: [11, 12],
        },
        {
          name: 'scan',
          description: 'Scanner-specific method',
          output: 'Scanning at 1200 DPI.',
          accessesProperties: ['scan_dpi'],
          codeLineRange: [14, 15],
        },
      ],
    },
    {
      id: 'C',
      name: 'C',
      parentIds: ['A'],
      roleLabel: 'Right Branch (Printer)',
      codeLineRange: [18, 25],
      inheritanceLine: 18,
      properties: [{ name: 'print_mode', value: 'Color' }],
      methods: [
        {
          name: 'action',
          description: 'Printer step + cooperative super().action()',
          output: 'C.action(): Printing → ...',
          accessesProperties: ['print_mode'],
          callsSuper: true,
          codeLineRange: [21, 22],
        },
        {
          name: 'print_page',
          description: 'Printer-specific method',
          output: 'Printing in Color mode.',
          accessesProperties: ['print_mode'],
          codeLineRange: [24, 25],
        },
      ],
    },
    {
      id: 'D',
      name: 'D',
      parentIds: ['B', 'C'],
      roleLabel: 'Diamond Child (All-in-One)',
      codeLineRange: [28, 32],
      inheritanceLine: 28,
      properties: [{ name: 'model', value: 'SmartHub-400' }],
      methods: [
        {
          name: 'action',
          description: 'Starts cooperative MRO super() chain: D → B → C → A',
          output:
            "['D.action(): Start', 'B.action(): Scanning', 'C.action(): Printing', 'A.action(): Base power initialized']",
          accessesProperties: ['model', 'scan_dpi', 'print_mode', 'power_source'],
          callsSuper: true,
          codeLineRange: [31, 32],
        },
      ],
    },
  ]),
};
