# utils

A small developer/devops toolkit built with React + Vite + shadcn/ui.

## Tools

### ConfigMap Conciliator

Compares two configs side by side and highlights keys that were added, removed, or changed.

Accepts any mix of the following formats on each side:

- **k8s ConfigMap YAML** — standard `kind: ConfigMap` manifest
- **k8s Deployment YAML** — extracts `env` entries from containers
- **launchSettings.json** — full file with `profiles`, merging all profiles
- **Single profile** — a single profile object with an `environmentVariables` block
- **Plain env object** — just `{ "KEY": "VALUE", ... }`, e.g. the value of `environmentVariables` pasted directly

### launchSettings → ConfigMap

Converts a C# `launchSettings.json` to a Kubernetes ConfigMap YAML, ready to apply with `kubectl`.

Options:
- **ConfigMap name** — defaults to `app-config`
- **Namespace** — optional; omitted from the manifest if not set

## Running locally

```bash
npm install
npm run dev
```

## Running with Docker

```bash
docker build -t utils .
docker run -p 8080:80 utils
```

Then open http://localhost:8080.

## Stack

- [Vite](https://vitejs.dev) + React 19
- [shadcn/ui](https://ui.shadcn.com) (Tailwind v4)
- [js-yaml](https://github.com/nodeca/js-yaml)
- [react-router-dom v7](https://reactrouter.com)
