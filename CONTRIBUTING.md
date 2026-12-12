# Contributing to unvibe

Thank you for your interest. Bug reports, ideas and pull requests are welcome.

## Before you start

- For a bug, open an issue with the bug report template: what you did, what you expected and what
  happened, with your versions.
- For a question or an idea, start a [discussion](https://github.com/OstvarH/unvibe/discussions).
- For a larger change, open an issue first so the approach can be agreed before you write code.

## Development

Requirements: Node.js 18 or newer.

```bash
npm test
```

The tests cover every scanner rule, the clean fixtures, the snapshot helpers and the skill's structure,
the same steps as CI.

## Pull requests

- Keep each pull request to one focused change, with tests for new behaviour.
- Make sure `npm test` passes.
- Describe what changed and why; update the README when behaviour changes.

## License

By contributing, you agree that your contributions are licensed under the project's
[MIT License](LICENSE).
