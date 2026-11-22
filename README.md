# TRAE CLI 2.0 for Ekko Studio

Agent API v1 integration for the TRAE CLI 2.0 `global` mode. The stable Studio ID is `plugin:trae/trae`. This is an independent integration.

## Install

Install TRAE CLI 2.0 from the [official guide](https://docs.trae.cn/cli_get-started-with-trae-cli-2) on the machine running the Studio server. Run `traecli login` as the same operating-system account, then check `traecli login status`. Complete workspace trust and platform setup in the native terminal if prompted. For unattended accounts, TRAE documents PAT sign-in in the same guide. Complete PAT sign-in in the native CLI before starting the plugin.

Install `github:EKKOLearnAI/ekko-studio-plugin-trae#<full-40-character-commit>` in the Studio plugin center and enable the plugin. Open Agent management to check the installed version. The administrator account and Studio Profile that enable the plugin are the only ones that can use that installation's native login. Control access to the Studio server's operating-system account separately.

The server finds TRAE on its absolute PATH entries or at the vendor's default locations. On Windows it looks for `traecli.exe` or the official installer's `traex.exe` under `%LOCALAPPDATA%\Programs\TraeCLI\bin`. On macOS and Linux it also checks `$XDG_BIN_HOME` and `~/.local/bin`. Server operators can set `EKKO_TRAE_EXECUTABLE` to an absolute executable path and restart Studio. Use a native `.exe` on Windows.

## Verification and current limits

- macOS arm64 with TRAE CLI `0.216.0` reached ACP v1 initialization. Its native session creation requires TRAE Enterprise sign-in. The automated suite covers the adapter with a fixture engine.
- Chat uses the CLI's configured default model. Change the native default with TRAE's configuration. Studio-side enumeration of the vendor model catalog is pending.
- Native workspace trust, approvals, an authenticated turn, cancellation, and a Windows native smoke test need vendor account or device access. Native session continuation is implemented as a candidate and disabled in Agent capabilities pending an authenticated restart test. Chat sends the prior Studio conversation when creating a new native session.
- Scoped models, additional Studio surfaces, and model-proxy isolation require separate validation.

## Development

Node.js 24 or later. Run `npm ci --ignore-scripts`, `npm run harness:check`, `npm test`, and `npm pack --dry-run --ignore-scripts`. The `server.mjs` entry and original icon are committed as installable assets. Use the [development guide](docs/DEVELOPMENT.md) for local plugin registration. See [runtime boundaries](docs/CONTRACTS.md) for the ACP and checkpoint contracts.

## License

Plugin code and the original terminal icon are MIT licensed. The bundled Studio SDK carries its own [MIT license](sdk/LICENSE) and [attribution](sdk/NOTICE). TRAE CLI, its terms, and its trademarks belong to their respective owners. Install the CLI separately from the official distribution. See the vendor's [open-source software notices](https://docs.trae.cn/cli_open-source-software-notice) for the CLI's components.
