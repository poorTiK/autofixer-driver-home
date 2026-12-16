# Comments

Write a comment only for something that is genuinely not obvious. Structure and name the code so that a reader does not need narration.

- **Justified:** a constraint that the code cannot express. Examples are a platform gotcha, a race that the code defends against, a deliberate "why not", and a framework workaround.
- **Never:**
  - Do not restate what the code does.
  - Do not describe a layout that the code already shows.
  - Do not cite a plan or an acceptance criterion ("per AC-3").
  - Do not narrate the history of a change ("this now also covers…").
- **Doc comments** obey the same rule. Write one short line when it adds something that the name does not say. If not, write none.
- **Length:** use the fewest lines that state the constraint. Never write a paragraph.

This rule applies to every agent that writes or reviews code.
