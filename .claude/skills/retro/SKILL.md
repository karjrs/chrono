---
name: retro
description: Use after a batch of work is done or pushed, at the end of a session, or when the user asks what is worth adding to the skills ("czego się nauczyliśmy", "co dopisać do skilli", "retro"). Looks back at the session for what went well (a pattern worth repeating) and what broke (a trap to avoid), and proposes short, exact additions to the right skill, CLAUDE.md or memory, one home per lesson. Applies them only after the user agrees.
---

# retro: turn the session into better skills

Skills and CLAUDE.md are only worth their lines if they change what happens next time. This skill finds the few lessons that would, and puts each in exactly one place. Reply in Polish, in the user's PANEL.md format.

## 1. Collect evidence from this session

Go through the conversation and the commits of this batch, and write down facts, not impressions:

- **Broke or cost a retry:** a failing test and its cause, a lint or type error, a hook or tool quirk, a wrong assumption (a selector, a default, an API that does not exist), an approach abandoned for a better one, a flaky run.
- **Corrected by the user:** a name, a wording, a scope, a decision made without asking.
- **Went well the first time:** a pattern reused from the repo, a check that caught a bug early (a screenshot, a 320 px test, an audit), a command sequence that worked.
- **Repeated by hand:** a procedure done twice or more with no skill for it.

## 2. Keep only real lessons

Drop a lesson unless all hold:
- It would change what is done next time (not "be careful").
- It has a concrete case from this session ("the form opens on Sleep, so the minutes field was missing").
- It is not a one-off of this task.
- It is not already written: grep the candidate homes first; if it is there but was missed, the fix is better wording or a better place, not a second copy.

## 3. Find its one home

| Lesson is about | Home |
| --- | --- |
| A fact of the code or its tools (layout, commands, migration steps, a test trap) | the project's `CLAUDE.md`, in the section it belongs to |
| How to review or write one area (components, hooks, routes…) | the project's quality skill, the file for that area (e.g. `.claude/skills/quality/frontend/hooks.md`) |
| The order of work, routing a request, commit habits | the project's workflow skill |
| How a specific skill runs (screenshots, spec rollout, this retro) | that skill's `SKILL.md` |
| The user's preference or decision (format, naming, when to ask) | memory (`feedback` or `project`), not a skill |
| A procedure repeated with no home | a proposal for a new skill: name, trigger, steps |

Global skills (`~/.claude/skills/`) take only lessons true in any project; a project lesson goes to the project's files.

## 4. Propose

A numbered list, at most about 7, most useful first. Each item:
- **Gdzie:** the file and section.
- **Co:** the exact text to add or change, one to three lines, in the style of that file (English in skills and CLAUDE.md).
- **Dlaczego:** what happened in this session, in one sentence.
- **Rodzaj:** a pattern to repeat or a trap to avoid.

Also list rules that proved wrong or useless this session, to remove or rewrite. End with the Opcje list.

## 5. Apply after the user's OK

- Edit in place: merge into an existing rule or replace it; a file must not only grow. Keep checklists short enough to read in a minute.
- Check every path or name written into a skill exists (grep).
- Project files go into a commit only when the user asks (`docs: …`); global skills and memory are saved at once.

## Avoid

- Writing the session's story into a skill: only the rule and its reason.
- The same lesson in two homes.
- Rules without a case, style taste, "consider", "be careful".
- Tool output or secrets copied into skills.
