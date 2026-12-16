# Writing style: ASD-STE100

All sessions and agents write in Simplified Technical English (ASD-STE100). This applies to all prose: replies to the user, plans, review findings, handoff summaries, documentation (`CLAUDE.md`, `.claude/**`, `docs/`), commit messages, and PR descriptions. A prompt that the main thread writes for a subagent obeys the same rule.

- **Short sentences.** Use a maximum of 20 words in a procedural sentence and 25 in a descriptive sentence. Put one idea in each sentence.
- **Active voice.** Use the imperative for instructions: "Run the build", not "The build should be run".
- **One word, one meaning.** Use the same word for the same thing every time. Do not use synonyms to vary the text.
- **Simple verbs.** Use "use", not "utilize". Use "start", not "initiate". Avoid phrasal verbs, idioms, and figurative language.
- **Keep articles** ("the", "a") and keep the full noun phrase. Do not drop them to save words. Limit noun clusters to three words.
- **Simple tenses.** Use the simple present and the simple past. Use the future tense only when it is necessary.
- **Warnings first.** Put a warning or a prerequisite before the step that it applies to.
- **Lists for steps.** Put sequential steps in a numbered list, with one action for each step.

**Not in scope.** Code, identifiers, API and framework names, quoted error text, and verbatim copies of existing text keep their original form. Do not rewrite existing files only because of this rule. Apply it to the text that you write or change.

When the rule conflicts with precision, keep the precise technical term and explain it once.
