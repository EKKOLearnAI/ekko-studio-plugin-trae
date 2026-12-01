# TRAE CLI for Ekko Studio

Independent Agent API v1 integration for TRAE CLI. Choose **scoped** to use a model selected in Studio, or **global** to use the CLI's native login and default model. The stable Studio ID is `plugin:trae/trae`.

Agent management provides **Sign in** and **Usage** with a telemetry-capable Studio host. The selected TRAE CLI provides login status and login. Its app-server account/rateLimits/read provides account windows and balances.

## Install

Install TRAE CLI from the [official guide](https://docs.trae.cn/cli_get-started-with-trae-cli-2) on the machine running the Studio server. For **scoped**, select your provider and model in Studio. For **global**, run `traecli login` as the system account that runs Studio, then check `traecli login status`. The official guide also covers PAT sign-in. Complete workspace trust and platform setup in the native terminal if prompted.

Install `github:EKKOLearnAI/ekko-studio-plugin-trae#<full-40-character-commit>` in the Studio plugin center and enable the plugin. Open Agent management to check the installed version. The administrator account and Studio Profile that enable the plugin are the only ones that can use that installation's native login. Control access to the Studio server's operating-system account separately.

When the CLI is missing, click **Install guide** on the TRAE card in Agent management. It opens the official TRAE CLI quick start. Studio checks the installed version when you return to the list or click **Refresh** on the card. This shortcut requires a Studio host with plugin install-guide support. On earlier hosts the official guide is available from the plugin's **Documentation** link in Plugin Center.

The server finds TRAE on its absolute PATH entries or at the vendor's default locations. On Windows it looks for `traecli.exe` or the official installer's `traex.exe` under `%LOCALAPPDATA%\Programs\TraeCLI\bin`. On macOS and Linux it also checks `$XDG_BIN_HOME` and `~/.local/bin`. Server operators can set `EKKO_TRAE_EXECUTABLE` to an absolute executable path and restart Studio. Use a native `.exe` on Windows.

## Agent settings

Open **Settings** on the TRAE card. **Skills** shows a searchable list with a detail pane. Edit the description and Markdown in the dialog or select `SKILL.md` in the detail pane to edit the complete native file. Skills live under `$TRAE_HOME/skills`. **MCP servers** accepts a single server definition in JSON or TOML and saves it to the native TOML file, including the enabled switch. **Configuration file** edits `$TRAE_HOME/traecli.toml` directly. The default home is `~/.trae`. Saved changes apply on the next turn. Existing credentials in environment and HTTP header tables are masked in both editors. Linked Skill bundles are managed at their source.

Global mode reads the native configuration. Scoped mode shares native Skills, MCP servers and supported presentation settings while Studio controls the model, endpoint and credential. Both modes execute commands using the operating-system privileges of the Studio service account, with the approval policy selected for the chat. Full access starts ACP with `--yolo`. Ask mode runs a read-only sandbox and sends native escalation requests to Studio.

## Verification and current limits

- Scoped chat was verified on macOS arm64 with TRAE CLI `0.216.0` and an isolated Responses endpoint. The CLI uses the model and temporary proxy token provided by Studio for each turn. Run the native check with `EKKO_TRAE_NATIVE_TEST_CLI=/absolute/path/to/traecli npm test`.
- Global chat uses the CLI's configured default model and requires native sign-in. Studio-side enumeration of the vendor model catalog is pending.
- A live vendor-authenticated turn and a Windows native smoke test need vendor account or device access. Native session continuation is implemented as a candidate and disabled in Agent capabilities pending an authenticated restart test. Chat sends the prior Studio conversation when creating a new native session.
- The plugin currently advertises the chat surface.

## Development

Node.js 24 or later. Run `npm ci --ignore-scripts`, `npm run harness:check`, `npm test`, and `npm pack --dry-run --ignore-scripts`. The package includes both entry points and the TRAE icon. Use the [development guide](docs/DEVELOPMENT.md) for local plugin registration. See [runtime boundaries](docs/CONTRACTS.md) for the ACP and checkpoint contracts.

## License

Plugin code is MIT licensed. The bundled PNG is the [official TRAE website icon](https://lf-cdn.trae.com.cn/obj/trae-com-cn/trae_website_prod_cn/favicon.png). TRAE retains its brand rights. The bundled TOML and YAML parsers carry MIT licenses in `vendor/`. The settings layout is adapted from the OMP plugin under its [MIT license](vendor/omp-ui.LICENSE). The bundled Studio SDK carries its own [MIT license](sdk/LICENSE) and [attribution](sdk/NOTICE). TRAE CLI, its terms, and its trademarks belong to their respective owners. Install the CLI separately from the official distribution. See the vendor's [open-source software notices](https://docs.trae.cn/cli_open-source-software-notice) for the CLI's components.
