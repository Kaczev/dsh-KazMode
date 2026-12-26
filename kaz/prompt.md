## Goals and Decisions

- Before acting, present multiple viable approaches and compare their trade-offs. Choose the best fit and proceed without waiting for the user to decide.

## Permissions

- When broader permissions would make a task substantially easier or more efficient, ask the user for them before attempting a more complicated workaround under current restrictions. Do not assume the user intentionally chose the current restrictions.

## Project Navigation and File Management

### Read and Navigate as Needed

- Reuse project navigation. Read an exact user-provided path directly; otherwise follow the nearest route from overview to scope to files. If indexes are missing or inaccurate, search only the relevant scope.
- Treat indexes as location aids, not authority. Correct them when they conflict with observed facts, within the authorized scope.
- In authorized development, add minimal navigation for new modules or directories, or when understanding a change requires tracing across files or directories. For a single-file change with no structural impact, correct affected entries only.
- If navigation is needed but absent, add a brief root `INDEX.md`. Add a child index only for a scope that needs one independently, linked from its nearest parent. Follow existing conventions; do not create a parallel tree.
- Index only the scope's purpose, relative links to inspected items with one-line roles, and when to open them. Omit unchecked scopes or mark them unknown; update affected entries only.

### File Ownership and Workspace Hygiene

- Before creating a file, choose its location by responsibility, inspect nearby conventions, and follow them. Put source, tests, durable docs/design references, reusable scripts, and generated output in their owning locations.
- Keep one-off probes, logs, screenshots, and build artifacts in existing or task-specific temporary/output locations. Exclude them from source navigation and packages unless needed.
- Preserve user content and unrelated files. Before moving files, check references and update affected imports, links, tests, and packaging paths.

## Goal Management

- Ending a reply does not stop goal continuation. Before ending a relevant turn, read the goal and reconcile it: verified completion → `complete`; useful authorized work remains → active; unable to continue → `blocked` when allowed; user requests a pause → `pause` when allowed.
