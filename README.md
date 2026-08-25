# Bullet Joplin

A bullet journal plugin to help user implement bullet journalling in Joplin.

This plugin targets **Joplin 3.6+** on **desktop and mobile**.

## Current features

- **Configure Bullet Joplin** menu (desktop: Tools → Bullet Joplin)
- On mobile, the same command is available from the editor toolbar
- **Bullet Joplin Folder**: pick a notebook from your notes collection to use as the Bullet Journal folder
- The same folder setting is also available in Joplin Configuration → Bullet Joplin

Further bullet journaling features will be added later.

## Development

Requires Node.js 18+.

```bash
npm install
npm run dist
```

This compiles the plugin to `dist/` and creates a `.jpl` archive under `publish/`.

To load it in Joplin:

1. Open Joplin in development mode (a separate profile).
2. Go to Configuration → Plugins → Advanced.
3. Set **Development plugins** to this repository directory.
4. Restart Joplin.

See [GENERATOR_DOC.md](./GENERATOR_DOC.md) for plugin framework details.
