# TRAE runtime contracts

The host registers `trae/trae` through Agent API v1. Both modes check the activator's Studio account and Profile against the trusted caller. Global mode inherits an allowlist of system variables, native home and optional TRAE host settings. Its catalog uses `native-default` for the configured TRAE default and reports the native login status.

Scoped mode declares `codex_responses` as its wire protocol to Studio. Each turn starts in the conversation workspace with a fresh private `TRAE_HOME` under the host runtime directory. CLI overrides bind the model and provider URL to the current Studio selection. The provider reads the temporary proxy credential from a dedicated environment variable excluded from native shell tools. The turn removes its private directory after the ACP process closes, including on failure or cancellation. Studio owns proxy token revocation.

For the authorized account and Profile, an absent executable returns `installed: false`, an empty version and `source: 'not-installed'`. Agent management uses `management.installGuideUrl` to link directly to the official guide. An unrecognized version or denied access returns a separate diagnostic.

Each turn starts a TRAE ACP v1 subprocess with the authorized workspace as its current directory and `acp serve`. Full access adds `--yolo`. Ask mode sets a read-only sandbox and an on-request approval policy. The client passes approved host attachments as image blocks, embedded resources or resource links according to the negotiated capabilities. Embedded attachments have an aggregate 8 MiB limit. The prompt adds Studio instructions and, when starting a new native session, prior Studio messages. Run-scoped MCP values use the ACP stdio or advertised HTTP/SSE formats. The plugin does not offer ACP filesystem or terminal client capabilities. Native commands run with the Studio host account’s access, including outside the conversation workspace.

Streamed text builds one final assistant reply. The plugin signals tool starts and terminal status without forwarding raw tool input or tool results. ACP permission requests are tied to the current native session ID and are cancelled if the session or request is invalid. In ask mode all native permission requests, including command escalation, use Studio approval. TRAE can cancel the current prompt after a denied request. An explicit approval maps to ACP allow-once. A denial selects reject-once when available. Other outcomes cancel. Approval text masks common credential assignments and bearer headers. Native stderr and raw ACP error text stay outside Studio logs and errors.

Studio cancellation and the run deadline send `session/cancel` for an active native prompt, give the process a short grace period, then close or terminate it. ACP setup has its own 20-second bound. A process is released at the end of each turn.

Candidate checkpoint schema 1 stores a native session ID and a digest of the trusted caller, Profile, Studio conversation, mode, and canonical workspace. A restore checks that digest before loading. An ACP agent must advertise `loadSession`, and replay events are suppressed during load. A load failure is surfaced to the caller. The production definition keeps `resume: false` until a real authenticated Studio host restart confirms the same native session.

## Native settings

The three agent-settings views use the four resource RPCs in the contract. The plugin checks the activator’s user and Profile for each RPC. A document revision binds edits to the last read. A new Skill or MCP server uses an empty revision. Writes preserve unrelated TOML and Skill sidecar files. Linked Skills are displayed as externally managed. With no local file, the settings editor starts with empty TOML.

Global turns read the native home. Scoped turns reference its Skill bundles and reproduce the native MCP and Skill configuration in the temporary home. Studio-managed MCP names take precedence. Portable settings include model verbosity, reasoning summary, personality and the project documentation size limit. Model providers, authentication files and trust settings stay in the native home.

Valid Skill documents also expose their description and the start of the Markdown body. The structured editor sends a description and body with the displayed revision. Omitting the description retains full-file editing, including repair of malformed frontmatter.

## Agent management account and usage

The selected TRAE CLI provides login status and login. Its app-server account/rateLimits/read provides account windows and balances. Management checks the activating Studio account and Profile before probing the native engine. The SDK validates the account and quota projections. Credentials and raw CLI diagnostics stay outside the response.

## 单聊安全插入

当前 ACP 连接在初始化时明确返回 `_meta.steering.supported: true` 才向宿主注册原生追加。注册随用户提示结束而释放。未声明时保留中断插入。仅使用当前请求的会话与取消信号，不改变审批和恢复规则。
