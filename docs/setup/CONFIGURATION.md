# Configuration

NomadWorks reads repository-local configuration from `.nomadworks/nomadworks.yaml`.

This file is typically created during PMA-led setup or by global auto-onboarding when the plugin is configured with `onboarding: "auto"`.

## Global plugin options

NomadWorks can be configured globally in OpenCode with plugin options:

```json
{
  "plugin": [["@neuralnomads/nomadworks", {
    "onboarding": "auto",
    "default_team_mode": "full",
    "auto_init_git_repos_only": true,
    "pai_root": "~/.config/nomadworks/pai",
    "sync_repo_path": "~/nomadworks-memory"
  }]]
}
```

- `onboarding`: `off`, `suggest`, or `auto`. `auto` creates missing repo scaffolding without asking PMA.
- `default_team_mode`: `mini` or `full` for auto-created repo config.
- `auto_init_git_repos_only`: defaults to true; set false to allow auto-init outside Git repositories.
- `pai_root`: global PAI root shared across repositories.
- `sync_repo_path`: default sync repository for global PAI and workspace memory.

## Minimal config

```yaml
enabled: true
team_mode: full

defaults:
  # provider: openai
  # model: gpt-5.4

features:
  debug_dumps: true
  codemap_verification: true
  # drive_to_done: false
  # session_memory: false
  # pai_context: false

policies:
  extract_defaults: none

agents:
  product_manager:
    enabled: true
```

## Top-level sections

- `enabled`: Turns the NomadWorks agent set on for the repository.
- `team_mode`: The supported team preset. Use `mini` for PMA + BA + Tech Lead only, or `full` for the complete collective. If omitted in an existing repository, NomadWorks defaults to `full`.
- `defaults`: Shared defaults for providers, models, permissions, and other agent config fields.
- `features`: Plugin feature flags such as debug dumps and validation behavior.
- `policies`: Policy extraction controls for generated reference policy files.
- `agents`: Per-agent enablement and config overrides from `nomadworks.yaml`.

## Supported team modes

### `mini`

- Enabled by default: `product_manager`, `business_analyst`, `tech_lead`
- Intended for: `tiny` and `standard` tasks in simple repositories
- Not supported: `complex` work and `workflow_runner`

### `full`

- Enables the full NomadWorks Collective by default
- Intended for: repositories that need the complete role set, including `workflow_runner`
- Supports: `tiny`, `standard`, and `complex`

## Common uses

### Override a model for one agent

```yaml
agents:
  developer:
    provider: openai
    model: gpt-5.4
```

### Disable an optional agent in a repo

```yaml
agents:
  ui_ux_designer:
    enabled: false
```

Mandatory agents cannot be disabled:

- `product_manager`
- `business_analyst`
- `tech_lead`

### Extend agent tools

```yaml
agents:
  workflow_runner:
    tools_add:
      - nomadworks_validate
```

### Generate bundled policy references

```yaml
policies:
  extract_defaults: all
```

This writes the bundled default policy files to `.nomadworks/generated/policies/` for reference. Those generated files are not used directly at runtime. To customize one, copy it into `.nomadworks/policies/` and edit the copy.

### Add repository-specific agent instructions

Create `.nomadworks/agent-additions/<agent>.md` to append repository-specific instructions to a bundled or custom agent prompt.

### Add repository-local agents or override a bundled base prompt

Create `.nomadworks/agents/<agent>.md` to:

- replace the bundled base prompt for an existing agent, or
- define a brand new custom repository agent

## Operational notes

- The `product_manager` agent becomes the default primary agent when NomadWorks is enabled.
- Repository-local full agent definitions can live in `.nomadworks/agents/`.
- Repository-local additive agent instructions can live in `.nomadworks/agent-additions/`.
- Repository-local policy overrides can live in `.nomadworks/policies/`.
- Generated reference policy files are written to `.nomadworks/generated/policies/` when `policies.extract_defaults` is set to `all`.
- Final agent prompts are dumped to `.nomadworks/generated/agents/` when `features.debug_dumps` is enabled.

## Feature flags

- `features.keep_builtin_agents`: when `true`, NomadWorks will not disable agents that OpenCode already registered, including built-in agents such as `build`, `plan`, `general`, and `explore`. NomadWorks will still set `product_manager` as the default agent.
- `features.drive_to_done`: when `true`, PMA may explicitly keep a task lifecycle moving until `DONE`, `HARD BLOCKER`, or `CYCLE LIMIT` using the existing task/evidence workflow.
- `features.session_memory`: when `true`, enables portable workflow memory export/import tools.
- `features.pai_context`: when `true`, injects selected global and workspace PAI user files into configured agent prompts.

## Session memory

```yaml
features:
  session_memory: true

session_memory:
  repo_path: ../nomadworks-memory
  include_runtime: false
  include_pai_user: false
  include_opencode_sessions: false
  opencode_command: opencode

sync:
  repo_path: ../nomadworks-memory
  auto_pull_on_start: false
  auto_push_on_stop: false
```

`nomadworks_memory_export` writes workflow session summaries, task registries, SCR registries, and `.nomadworks/pai/MEMORY/` into a Git-friendly exchange directory. Raw runtime transcripts are excluded unless `include_runtime` is true. PAI user context is excluded unless `include_pai_user` is true.

Use `nomadworks_session_export` to export the current OpenCode session, or pass explicit session IDs to export selected sessions using native `opencode export <sessionID>` JSON. Use `nomadworks_session_import` on another machine to import those files with native `opencode import <file>`. `nomadworks_sync_import` also imports all exported OpenCode sessions listed in the workspace manifest after `nomadworks_sync_pull`.

## PAI context

```yaml
features:
  pai_context: true

pai:
  global:
    enabled: true
    sync: true
  workspace:
    enabled: true
    sync: true
  context_files:
    - USER/ABOUTME.md
    - USER/TELOS.md
    - USER/AISTEERINGRULES.md
  apply_to_agents:
    - product_manager
    - business_analyst
    - tech_lead
```

When enabled, NomadWorks appends selected global PAI files first, then selected workspace PAI files. Global PAI lives outside the repository and carries durable personal context; workspace PAI lives under `.nomadworks/pai/` and carries project-specific memory. Neither overrides repository truth, SCRs, task files, evidence, docs, or CodeMaps.

## Sync scopes

`nomadworks_sync_export` and `nomadworks_sync_import` manage two scopes by default:

- `global`: global PAI under `global-pai/` in the sync repository.
- `workspace`: repo-specific NomadWorks memory under `workspaces/<repo-id>/`.

Use `scopes: global`, `scopes: workspace`, or `scopes: all` to control what moves. Imports skip existing files unless `overwrite: true` is provided.
