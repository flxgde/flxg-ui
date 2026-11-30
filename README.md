# flxg-ui

Workspace for **@flxgde/ui** – a lightweight, signal-only Angular component library built on Angular CDK and
Tailwind CSS 4 – and its showcase/documentation app.

| Project    | Path                |                                                                                  |
| ---------- | ------------------- | -------------------------------------------------------------------------------- |
| `ui`       | `projects/ui`       | The library, published as `@flxgde/ui` ([package README](projects/ui/README.md)) |
| `showcase` | `projects/showcase` | Docs + manual test app                                                           |

```bash
npm start        # showcase
npm test         # library tests
npm run lint     # ESLint
npm run build    # library + showcase
```

## Docs

- [Architecture & decisions](docs/ARCHITECTURE.md)
- [Conventions](docs/CONVENTIONS.md)
- [Testing](docs/TESTING.md)
- [Roadmap & TODOs](docs/ROADMAP.md)
- [Migration from PrimeNG](docs/MIGRATION.md)

## Publishing

```bash
npm run build:ui && cd dist/ui && npm publish --access public
```

or push a `v*` tag – CI publishes via npm trusted publishing (OIDC, no token; one-time setup in `docs/RELEASING.md`). `npm run build:ui` ends with
`scripts/check-package.mjs`, which checks the tarball contents (`npm pack --dry-run` in `dist/ui`).
