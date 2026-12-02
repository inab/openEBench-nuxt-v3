# openEBench-nuxt

OpenEBench web frontend, built with [Nuxt 4](https://nuxt.com) (Vue 3, Pinia, Nuxt UI), authenticated against Keycloak through [`@sidebase/nuxt-auth`](https://sidebase.io/nuxt-auth).

## Requirements

- Node.js `>=26.13.1 <27` and npm `>=12.2.2 <13` (see `engines` in [package.json](package.json)). The Node version is also recorded in [.nvmrc](.nvmrc); `nvm use` selects it if installed. Node 26 ships with npm 11, so install npm 12 separately.

## Getting started

```bash
# install dependencies (also runs `nuxt prepare`)
npm ci

# create your local environment file and set NUXT_AUTH_SECRET
cp .env.example .env

# dev server with hot reload at http://localhost:3001
OEB_CONFIG_FILE=config/devci.json AUTH_ORIGIN=http://localhost:3001 npm run dev
```

### Useful scripts

| Command             | What it does                               |
| ------------------- | ------------------------------------------ |
| `npm run build`     | Production build into `.output/`           |
| `npm run preview`   | Preview the production build               |
| `npm test`          | Unit tests (Vitest)                        |
| `npm run coverage`  | Tests with coverage                        |
| `npm run lint`      | ESLint (`npm run lint:fix` to apply fixes) |
| `npm run format`    | Prettier                                   |
| `npm run typecheck` | `nuxt prepare` + `vue-tsc`                 |

Run `npm run typecheck`, `npm run lint`, and `npm run test -- --run` before submitting changes. Avoid `any` (`@typescript-eslint/no-explicit-any` is an error), and when you change a component prop, update every call site.

## Authentication

Login uses Keycloak (public client, PKCE) via NuxtAuth with the `authjs` provider. The handler lives in [server/api/auth/[...].ts](server/api/auth/[...].ts) and the module is configured in the `auth` block of [nuxt.config.ts](nuxt.config.ts).

Relevant environment variables:

| Variable                                                | Purpose                                                          |
| ------------------------------------------------------- | ---------------------------------------------------------------- |
| `NUXT_AUTH_SECRET`                                      | Signs and encrypts the session cookies. **Required at runtime.** |
| `AUTH_ORIGIN` / `APP_BASE_URL`                          | Public origin of the app. Auth URLs are `<origin>/api/auth/...`. |
| `KEYCLOAK_HOST`, `KEYCLOAK_REALM`, `KEYCLOAK_CLIENT_ID` | Keycloak server, realm and client.                               |

### Authentication secret

`NUXT_AUTH_SECRET` is needed when the app runs, not to build the image directly. The devci Compose file requires it for Compose commands as well. Generate one per environment with `openssl rand -hex 32` and never commit it.

- Locally: put `NUXT_AUTH_SECRET=...` in a git-ignored `.env` (see [.env.example](.env.example)). The devci compose file requires it; `docker-compose.local.yml` falls back to a dev-only value.
- Deployed (test2, preprod, sandbox): add it to each service in the [oeb-docker-compose](https://github.com/inab/oeb-docker-compose) repo, reading a different value per environment from the VM's `.env`:

  ```yaml
  environment:
    - NUXT_AUTH_SECRET=${AUTH_SECRET_TEST2}
  ```

  Set it on the VM **before** the new image is pulled, otherwise authentication fails in that environment. Changing the value signs all users out once.

## Auto deployment

Images are built by GitHub Actions workflows in [.github/workflows](.github/workflows), all using [Dockerfile.production](Dockerfile.production), and pushed to `ghcr.io/inab/openebench-nuxt-v3`:

| Push to branch           | Workflow                                                       | Image tag  |
| ------------------------ | -------------------------------------------------------------- | ---------- |
| `main` (and any git tag) | [image-publishing.yml](.github/workflows/image-publishing.yml) | `:test2`   |
| `preprod`                | [docker-preprod.yml](.github/workflows/docker-preprod.yml)     | `:preprod` |
| `sandbox`                | [docker-sandbox.yml](.github/workflows/docker-sandbox.yml)     | `:sandbox` |

The `main` workflow also runs the unit tests before building. On the VM, [Watchtower](https://containrrr.dev/watchtower/) detects the new tag and recreates the container.

### Runtime configuration (test2, preprod, sandbox)

The image is identical for every environment. URLs, Keycloak realm/client, etc. are **not** compiled in: the browser fetches `/config.json` before any API or Keycloak call, and the server reads the same file at start-up. The file is [config/config.json](config/config.json) (defaults = test2), located at `/app/config/config.json` in the container (override the path with `OEB_CONFIG_FILE`). To reconfigure an instance, bind-mount your own file read-only over it:

```yaml
volumes:
  - ./config/preprod.json:/app/config/config.json:ro
```

or with `docker run`:

```bash
docker run --rm -ti -e NUXT_AUTH_SECRET=<secret> \
  -v $PWD/preprod.json:/app/config/config.json:ro \
  -p 3000:3000 ghcr.io/inab/openebench-nuxt-v3:preprod
```

The same trick works for any file baked into the image, e.g. replacing the logo:

```bash
docker run --rm -ti -e NUXT_AUTH_SECRET=<secret> \
  -v $PWD/my_logo.png:/app/.output/public/_nuxt/opeb_logo.k4Txqcx6.gif:ro \
  -p 3000:3000 ghcr.io/inab/openebench-nuxt-v3:test2
```

(the hash in the logo file name changes between builds; check `.output/public/_nuxt/`).

#### Environment mapping

| Environment   | Branch    | Image tag     | Config file mounted at `/app/config/config.json`                                                               |
| ------------- | --------- | ------------- | -------------------------------------------------------------------------------------------------------------- |
| Production    | `main`    | `:test2`      | [config/config.json](config/config.json) (built into the image, no mount needed)                               |
| Preprod       | `preprod` | `:preprod`    | `preprod.json`: your own copy of [config/config.json](config/config.json) with preprod values, mounted over it |
| Sandbox       | `sandbox` | `:sandbox`    | `sandbox.json`: your own copy of [config/config.json](config/config.json) with sandbox values, mounted over it |
| Local production compose | - | built locally | [config/local.json](config/local.json), via [docker-compose.yml](docker-compose.yml)                         |
| Local dev compose / Devci | - | built locally | [config/devci.json](config/devci.json), via `OEB_CONFIG_FILE`                                               |

Keep one file per environment next to the compose file on its VM, each with that environment's `BASE_URL`, `AUTH_ORIGIN`, Keycloak realm and API URLs.

#### Applying a change to the config file

The browser gets the new values on the next page reload, but the server (login, staged API proxy) reads the file only at start-up, so restart the container after editing:

```bash
# docker compose (run in the folder with the compose file)
docker compose restart app            # service name: app in this repo's docker-compose.yml

# plain docker
docker restart <container-name>

# check what the running instance is using
curl -s http://localhost:3000/config.json
docker exec <container-name> cat /app/config/config.json
```

If your editor saves by replacing the file and the container still shows the old content, recreate it instead: `docker compose up -d --force-recreate app`. Hard-reload the browser (Ctrl+Shift+R) if the page still looks stale. Keys are those of `runtimeConfig.public` in [nuxt.config.ts](nuxt.config.ts) (`BASE_URL`, `AUTH_ORIGIN`, `KEYCLOAK_HOST`, `KEYCLOAK_REALM`, `KEYCLOAK_CLIENT_ID`, `SCIENTIFIC_SERVICE_URL`, `MONITORING.baseURL`...); missing keys fall back to the built-in defaults, and a missing/invalid file falls back to all defaults. The file is public, so never put secrets in it: `NUXT_AUTH_SECRET` and the SMTP settings stay environment variables. Changes are picked up after restarting the container (see below). The docker compose files for the oeb landscape are in <https://github.com/inab/oeb-docker-compose>.

`SCIENTIFIC_SERVICE_URL` is the common base for GraphQL, staged data, and query
requests; it works with or without a trailing slash. When updating a deployment,
set it in its mounted configuration file to the intended service URL and remove
the obsolete `SCIENTIFIC_SERVICE_URL_API` and `OEB_LEGACY_ANGULAR_URI` keys.
If the old scientific URLs differed, staged requests now use
`SCIENTIFIC_SERVICE_URL` too. Restart the server after changing the file.

## Project structure

| Directory              | Contents                                        |
| ---------------------- | ----------------------------------------------- |
| `app/`                 | Pages, components, layouts, plugins, middleware |
| `server/`              | Nitro API routes (auth, staged data, email)     |
| `stores/`              | Pinia stores                                    |
| `types/`, `constants/` | Shared types and constants                      |
| `tests/`               | Vitest unit tests                               |

# Local development with Docker (devci)

[docker-compose.devci.yml](docker-compose.devci.yml) runs the dev server in a container with the repository mounted at `/app` (so edits are picked up by hot reload) and `node_modules` kept in a Docker volume.

For the polling variant without nginx, use `docker compose -f docker-compose.local.yml up`. It uses the same localhost:3001 configuration as DevCI.

Set `NUXT_AUTH_SECRET` in your environment or git-ignored `.env` to a unique value generated with `openssl rand -hex 32` before running Compose.

```bash
docker compose -f docker-compose.devci.yml up
```

The nginx image is version-pinned; keep the version updated. To fetch updated image layers and recreate the proxy, run:

```bash
docker compose -f docker-compose.devci.yml pull proxy
docker compose -f docker-compose.devci.yml up -d proxy
```

DevCI reads public runtime settings from [config/devci.json](config/devci.json). Edit that file and reload the page to update browser-side settings; restart the `nuxt` service for server-side settings to take effect:

```bash
docker compose -f docker-compose.devci.yml restart nuxt
```

`AUTH_ORIGIN` is also set in `docker-compose.devci.yml` for Nuxt Auth. If the app origin changes, update it there too and recreate the `nuxt` service so the new environment value is applied.

Set `DEV_UID` and `DEV_GID` in your `.env` (see [.env.example](.env.example); get the values with `id -u` and `id -g`). The container then runs as your user, so files it creates (`.nuxt`, `node_modules`) are not owned by root. If they are missing, the container runs as root and you will hit permission errors; in that case fix the ownership with `sudo chown -R "$USER": .nuxt` and remove the `node-modules-volume` volume.

- Nuxt is available at <http://localhost:3001>. Use this URL to log in: the auth origin is set to it.
- An nginx proxy (see [nginx.conf.devci](nginx.conf.devci)) is available at <http://localhost:8080>. Both ports bind only to IPv4 localhost.
- `NUXT_AUTH_SECRET` is required from your environment or `.env`.

## Adding new dependencies

With docker compose running, run in a separate terminal:

```bash
DEPENDENCIES=mynewdependency docker compose -f docker-compose.devci.yml run npm_install_deps
docker compose -f docker-compose.devci.yml restart nuxt
```

This updates [package.json](package.json) and [package-lock.json](package-lock.json). Check the output for peer dependency conflicts; if the new package breaks things, roll back both files and try another version.

With npm 12, `allow-remote` defaults to `none`. If an update fails with `EALLOWREMOTE`, first verify the tarball sources in the lockfile, then opt in for that command only. This repository's lockfile uses `registry.npmjs.org`:

```bash
npm update --allow-remote=all
npm audit fix --allow-remote=all
```

Do not enable `allow-remote=all` globally; it permits dependencies from arbitrary URLs.

## Uninstalling dependencies

```bash
DEPENDENCIES=mydependency docker compose -f docker-compose.devci.yml run npm_uninstall_deps
docker compose -f docker-compose.devci.yml restart nuxt
```

## Running custom `npm run` commands

Any script from [package.json](package.json) can be run inside the container with `NPM_RUN`. By default it runs `lint:fix`:

```bash
# check only
NPM_RUN=lint docker compose -f docker-compose.devci.yml run npm_run

# apply fixes
docker compose -f docker-compose.devci.yml run npm_run

# other scripts, e.g. the unit tests
NPM_RUN="test -- --run" docker compose -f docker-compose.devci.yml run npm_run
```

## Known vulnerabilities

On 2026-12-02, `npm audit` and `npm audit --omit=dev` reported two high-severity
entries: `tar` and its dependent `@mapbox/node-pre-gyp`, reached through Nitro's
build-time dependency tracing. The `tar` 7.5.24 override fixes one advisory,
but other findings remain. Version 8 addresses them but removes archive APIs
used by `@mapbox/node-pre-gyp`. Its
[maintainers](https://github.com/mapbox/node-pre-gyp) need to release a
compatible version, and the dependency chain through
[@vercel/nft](https://github.com/vercel/nft) and Nitro must adopt it. There is
no guaranteed release date.

The `glob` and `minimatch` overrides prevent other audit findings. Run
`npm audit` regularly with the versions specified in [package.json](package.json)
and review proposed fixes: `npm audit fix --force` can introduce breaking changes.
Audit results are point-in-time reports, not a guarantee of security.

### Security notifications

To follow updates, select **Watch → Custom → Releases** on
[mapbox/node-pre-gyp](https://github.com/mapbox/node-pre-gyp),
[@vercel/nft](https://github.com/vercel/nft), and
[micromatch/picomatch](https://github.com/micromatch/picomatch).

### Production image

The production image uses Alpine and Node.js; npm and npx are used during the build but are not included in the running image. The Dockerfile upgrades Alpine packages at build time. Rebuild with `docker build --pull --no-cache -f Dockerfile.production .` to pick up current base-image and package updates.

Rollup is overridden to 4.68.2 because 4.68.6 failed to parse Nitro modules during an Alpine build. On 2026-12-02, 4.69.3 built the Alpine image successfully, but four dashboard-editor tests failed in two full-suite runs; those tests passed with 4.68.2. Keep the pin and recheck both the image build and full test suite before removing it.

On 2026-11-18, the production image built successfully and its homepage and auth providers endpoint responded. A Trivy 0.76.2 vulnerability scan reported no findings in the Alpine packages or detected Node.js packages. This is a point-in-time scan, not a guarantee that the image is vulnerability-free: Trivy cannot fully identify dependencies bundled into application output. Continue to run `npm audit` separately and scan each rebuilt image, for example with `trivy image <image>`.

The runtime stage installs the locked `next-auth` version separately, but its transitive dependencies are resolved at image-build time rather than from the application lockfile. Scan every rebuilt image because that dependency set may change independently of `npm audit`.

### Development image and base-image warnings

The development image also uses Alpine, upgrades its OS packages at build time and retains npm for development. On 2026-11-12, Trivy 0.76.2 reported no Alpine OS findings and seven moderate findings in the detected Node.js packages: `glob` and `minimatch` in npm and the app's dependencies. These do not replace the lockfile audit above.

Docker editor warnings on `FROM` refer to the unmodified upstream base image, not the finished image after the Dockerfile upgrades its packages and npm. Different scanners can also report different counts or severities. Scan the actual rebuilt image as well as running `npm audit`; do not assume either scan covers everything. To refresh the development base and OS packages, use `docker compose -f docker-compose.devci.yml build --pull --no-cache`.

## Outdated dependencies

`npm outdated` (checked 2026-12-02 with Node.js 26.13.1 and npm 12.2.2) lists:

| Package | Current | Wanted | Latest |
| ------- | ------- | ------ | ------ |
| `typescript` | 6.0.3 | 6.0.3 | 7.0.2 |

Stay on TypeScript 6 for now: the current `@typescript-eslint` parser and plugin require TypeScript `<6.1.0`, and an isolated test of TypeScript 7.0.2 with `vue-tsc` 3.3.14 failed because `vue-tsc` could not load TypeScript's `./lib/tsc` entry point. `@vue/test-utils` is not the blocker. Revisit the upgrade when both the Vue type checker and TypeScript ESLint tooling support TypeScript 7.
