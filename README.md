DSH Orchestrator Presets

A plugin bundle for DeepSeek Harness (DSH) that adds Orchestrator and Worker agent presets with strict role separation, a composer worker-model selector, and a live worker context indicator.

Ideal for hybrid setups—such as using a strong cloud model for planning and verification while delegating coding and command execution to a local or faster model.

Features

Strict role separation: The Orchestrator runs in read-only mode and cannot modify files or execute shell commands; the Worker has the full coding toolset but cannot spawn subagents.

One worker at a time: The bundle sets `maxActiveSubagents: 1` on the Host's `subagent` plugin, so at most one worker can be live per subagent tree. A second spawn attempt is rejected by the runtime (ACTIVATION_LIMIT_REACHED) until the active worker finishes. Because this is set on the Host plugin, it applies profile-wide, not just to Orchestrator sessions; it is a compositional default that you can override in your plugin settings.

Composer worker-model selector: A compact menu next to the main model selector lets you pick a separate model for new workers (or inherit the orchestrator's model).

Worker context indicator: A ring and percentage showing remaining context for the active or most recent worker, with a per-worker token breakdown on hover.

Delegation mode switch: In the Orchestrator's main model menu, choose between the latest Reuse worker policy and the previous Fresh worker per step policy. The choice applies to the Orchestrator prompt, the Worker prompt, and the Orchestrator's Todo-tool availability.

Built-in localization: Supports English, Russian, and Chinese UI copy.

Presets

Orchestrator (orchestrator)

Plans the work, breaks down tasks, delegates implementation to workers, verifies results, and delivers the final report. Its prompt enforces a single-worker policy: only one worker runs at a time, and the orchestrator waits for the active worker to complete before sending the next step or starting another worker. The default Reuse worker mode sends related steps and follow-ups to the same worker via `send_message`; the optional Fresh worker per step mode restores the previous per-step flow.

Available: Read-only file access and workspace search (tool-fs read-only, tool-fs-search), subagent delegation and control (subagent, tool-subagent-control), clarifying questions (ask_user_question), result presentation (present), and context compaction. The `todo_write` tool is exposed in Fresh worker per step mode and masked from the Orchestrator in Reuse worker mode.

Restricted: No file writing/editing and no shell execution.

Worker (worker)

Executes delegated tasks and returns results automatically to the Orchestrator. It is prompted to work within a hard context window of about 32,000 tokens: keep reads targeted and bounded, keep command output quiet, avoid re-reading unchanged files, and stop with a concise handoff if the assigned step will not fit.

Available: Full filesystem and search access, bash / PowerShell (OS-dependent), background jobs (tool-jobs), web search and fetch (tool-web), skills (tool-skill), task list (todo), time context (time-context), and context compaction.

Restricted: Cannot delegate to other agents or ask the user directly.

Installation

Clone or download this repository and install its dependencies (`npm install` or `pnpm install`).

Add the bundle directory as a local plugin in DeepSeek Harness (requires dsh ^0.3.0-rc.2).

Restart or refresh your session to load the presets and composer controls.

Usage

Start a new session and select the Orchestrator preset (optionally set it as default in Settings → General).

Choose your main model for the Orchestrator in the composer, and use the adjacent Worker selector to pick a model for new workers (e.g., a local model or Same as orchestrator). The Worker selector appears only in the Orchestrator preset; Standard, Chat, Minimal, and Worker sessions keep the single main model selector.

Before delegating, enable the required access mode on the orchestrator session—child permissions are inherited and fixed when a worker starts.

Send your task to the orchestrator. It will call subagent to launch a worker with the full task prompt, verify the outcome, and report back.

Delegation modes

Open the main model menu in an Orchestrator session and use the Orchestrator delegation switch. It is profile-wide and saved in the bundle's `mode` configuration.

Reuse worker (default, `reuse`) — the latest policy. Codebase discovery is delegated to the worker in bounded passes, and read-only file tools are used only if the worker's report is contradictory. Reuse the same worker via `send_message` only for a small follow-up or correction that directly builds on its current step. Start a fresh worker for the next substantial step, after broad discovery or a step with large edits or command output, or when the next step needs different files; pass it a compact handoff with verified facts, changed paths, and the next narrow step. Delegation prompts are short bullet lists covering goal, target paths, relevant facts, and the exact verification command, with no code snippets or logs. Worker answers include the verification command and its status plus `git diff --stat`; a successful build/test and a clean, scoped diff-stat are sufficient for acceptance without reading files. The Orchestrator's final reports stay under five concise bullets and its `todo_write` tool is masked.

Fresh worker per step (previous, `fresh`) — restores the earlier policy. The Orchestrator may inspect files read-only to verify the worker's claims, and `todo_write` is available. The worker has a hard ~32,000-token context, and its instructions and tool schemas already use much of it: work is split into very small, self-contained steps, only the exact paths and minimum relevant facts for a step are passed, and after a step is verified a fresh worker is started for the next stage. `send_message` is reserved for clarifying or correcting the current step. Worker answers are compact and return the result, changed files, checks, and blockers without the strict verification-command and diff-stat format.

Once a session has been created with this version of the bundle, switching modes updates the active prompts and tool mask from the next model step. Sessions created under an earlier bundle revision keep the prompt and tool composition they started with; start a new Orchestrator session to opt into the switch.

Delegation is serialized: the bundle's `maxActiveSubagents: 1` on the Host `subagent` plugin means only one worker can be live at a time — a second spawn is rejected by the runtime until the current worker finishes. Note that because this limit is set on the Host plugin rather than inside the preset, it applies to the whole profile, not only Orchestrator sessions; it is a compositional default you can override in your plugin settings.

Worker Context Indicator

Next to the Worker model selector in an Orchestrator session, a small ring and percentage display the remaining context of the active (or most recent) worker. Hovering over it lists all direct workers in the session with their remaining percentage and approximate token counts.

Reads the contextPressure projection of each worker session.

Appears once a worker reports token usage and a context window (for local providers, make sure the context window size is configured in DSH model settings).

Hidden in child sessions and outside the Orchestrator preset (Standard, Chat, Minimal, and Worker sessions).

Compaction tuning

Both presets mount `@deepseek-ai/dsh-compaction-basic`, keep its defaults for large-window models, and override the three configured `unsloth` routes through `modelPolicies` in case either preset is switched to one. The overrides use `thresholdRatio: 0.8`, `headroomTokens: 4096`, `retainRatio: 0.1`, and `maxTokens: 4096` for a 32,000-token window. The package default headroom of 65,536 tokens does not fit such a window at all: `W − headroomTokens` is negative, so automatic pressure compaction cannot resolve a positive trigger.

With no per-request `maxTokens` (`O = 0`), the trigger is `floor(min(32000 × 0.8, 32000 − 4096)) = 25600` tokens, the retained tail is `floor(32000 × 0.1) = 3200` tokens, and the summary output cap is 4,096 tokens. The worker's fixed prompt and tool schemas already occupy roughly 15k tokens, leaving little working context; retaining only 3.2k tokens and capping the summary at 4.1k leaves usable room after compaction instead of immediately re-triggering it.

The general trigger is `floor(min(W × thresholdRatio, W − O − headroomTokens))`. If you change a route's `contextWindow`, add a per-request `maxTokens` cap, or configure another worker model, recalculate the override and ensure its retained budget (`(W − O) × retainRatio`, or `retainTokens`) stays below the trigger. The desktop profile declares `contextWindow: 32000` for these `unsloth` routes; DSH uses that value for both compaction and the worker context indicator.

Limitations

Profile-wide worker model: The composer selector updates the Host's Default Subagent model (subagent-model-selection-settings). Changes apply to all new workers across sessions, while existing workers keep their original model.

Permissions fixed at launch: Enable the access mode the worker needs on the orchestrator session before delegating.

No nested delegation: Workers cannot spawn subagents or call ask_user_question; questions and blockers are returned to the orchestrator.

Single live worker: With `maxActiveSubagents: 1` set on the Host `subagent` plugin, a worker spawn while another worker is still live is rejected by the runtime (ACTIVATION_LIMIT_REACHED). This applies profile-wide because it is a Host plugin setting, not a per-session preset value; override it in your plugin settings if you need parallel workers.

Preset editing: Presets are configured in cordis.patch.yml within this bundle (the Web preset page is read-only).

Composer width: In an Orchestrator session the Worker selector stretches over the free space after the access chip and yields its own label and model name when space runs out, so the main model name is not collapsed into the icon-only model trigger.

Existing sessions after an update: Prompt and tool changes are applied to new preset revisions. Sessions opened before this bundle update keep their earlier static prompts and tool set; start a new Orchestrator session once to use the updated 32,000-token prompts and the delegation switch.
