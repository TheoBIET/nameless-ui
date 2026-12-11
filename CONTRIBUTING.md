# Contributing

Thanks for helping. Nameless UI is young and moves fast; small, focused pull requests are the easiest to land.

## Setup

```sh
nvm use            # Node 26
corepack enable    # pnpm 12
pnpm install
pnpm check         # everything CI runs
```

## Before you open a pull request

- Read [AGENTS.md](AGENTS.md): conventions, folder layout and the Definition of Done apply to humans too.
- New component or primitive? Open an issue with the _component request_ template first so the API can be agreed.
- Run `pnpm check` and add a changeset (`pnpm changeset`) for any user-facing change.
- Keep the PR to one concern and fill in the template, including accessibility notes and bundle impact.

## Reporting bugs

Use the _bug report_ template with a minimal reproduction (a StackBlitz or a failing test is ideal).

## Code of conduct

This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md).
