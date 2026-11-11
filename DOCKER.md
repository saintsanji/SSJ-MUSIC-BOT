# Docker deployment

The bot and NodeLink read their runtime configuration from environment variables. Docker Desktop and Portainer supply these directly to the container; neither the image build nor container startup requires a `.env` file. `.env` is an optional convenience for local development and Docker Compose interpolation. If both `.env` and a container environment variable provide the same value, the container environment wins.

## Option A: bot and embedded NodeLink in one container

Build an image with embedded NodeLink (this is the default):

```powershell
docker build -t ssj-music-robot:local .
```

In Docker Desktop, select the image and click **Run**. Under **Optional settings → Environment variables**, add the required values:

| Variable | Required | Default / purpose |
|---|---|---|
| `DISCORD_TOKEN` | Yes | Discord bot token |
| `CLIENT_ID` | Yes | Discord application ID |
| `NODELINK_PASS` | Yes | NodeLink password; the embedded NodeLink receives this too |
| `NODELINK_HOST` | No | `127.0.0.1` for embedded NodeLink; set a reachable hostname for an external NodeLink |
| `NODELINK_PORT` | No | `3000` |
| `NODELINK_SECURE` | No | `false` |
| `IDLE_DISCONNECT_SECONDS` | No | `300` seconds; `0` disconnects as soon as the queue empties |
| `GUILD_ID` | No | Empty; only used for guild-scoped slash-command deployment |

For the embedded layout, keep `NODELINK_HOST=127.0.0.1`. The image build includes NodeLink by default. To use an external NodeLink instead, build with `--build-arg INCLUDE_NODELINK=false` and set `NODELINK_HOST` to its reachable address. `INCLUDE_NODELINK`, `NODELINK_REPOSITORY`, and `NODELINK_REF` are build-time settings, not runtime environment variables.

The container reports all missing required variables at startup. The NodeLink server is configured from the same `NODELINK_HOST`, `NODELINK_PORT`, and `NODELINK_PASS` values by the entrypoint. Its internal `NODELINK_SERVER_*` variables do not need to be entered separately.

### Portainer Stack

In Portainer, create a Stack using this repository's Compose file (Git repository deployment) or paste its contents into the Web editor. In the Stack's **Environment variables** section, add a separate name/value entry for each required variable:

| Name | Value |
|---|---|
| `DISCORD_TOKEN` | Your Discord bot token |
| `CLIENT_ID` | Your Discord application ID |
| `NODELINK_PASS` | The password NodeLink should use |

Enter the variable **names as well as their values**; use the names exactly as shown. Portainer uses them to substitute `${...}` in Compose, and the `environment` section in [compose.yaml](compose.yaml) maps the substituted values into the container. The required mappings default to empty so Compose can render the file, but the container will stop at startup with a clear error if you omit any required value. No `.env` file is needed.

You may also add optional variables such as `IDLE_DISCONNECT_SECONDS` or `CONTAINER_NAME`; otherwise Compose applies the documented defaults. If you deploy a prebuilt image instead of building from the repository, replace the Compose `build` section with `image: your-registry/ssj-music-robot:tag`.

### Local Docker Compose

For local development only, copy `.env.example` to `.env`, edit it, and run:

```powershell
docker compose up --build --force-recreate -d
docker compose logs -f music-bot
```

The image downloads NodeLink during its build. It uses `npm ci` when the selected NodeLink ref includes a lockfile; otherwise it uses `npm install`, which may resolve different dependency versions on later builds. The build pins NodeLink's transitive `basic-ftp` dependency to the Scout-fixed `6.2.1` release. The entrypoint starts NodeLink in the background, waits three seconds, then starts the bot. It passes the configured port and password to NodeLink without storing credentials in the image.

On Windows, `.gitattributes` keeps shell scripts in LF format, and the image normalizes the entrypoint as a safeguard. Recreate the container after rebuilding so it runs the updated image. Keep `.env` private; it is excluded from Git. `IDLE_DISCONNECT_SECONDS` accepts values from `0`–`2147483`.

## Option B: connect to an external NodeLink

Set `NODELINK_HOST` to the hostname/IP reachable from the bot container and disable embedding:

```dotenv
NODELINK_HOST=nodelink.example.net
NODELINK_PORT=3000
NODELINK_PASS=your_nodelink_password
INCLUDE_NODELINK=false
```

Then rebuild and start with `docker compose up --build -d`. The entrypoint skips launching NodeLink and starts the bot directly. Do not use `127.0.0.1` for a separate container or machine; loopback refers to the bot container itself.

## Logs and shutdown

```sh
docker compose logs -f music-bot
docker compose down
```

For Pelican/Pterodactyl deployment, import `pelican/egg-ssj-music-robot.json` and follow [PELICAN.md](PELICAN.md).
