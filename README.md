DSH Orchestrator Presets

A plugin bundle for DeepSeek Harness (DSH) that adds Orchestrator and Worker agent presets with strict role separation, a composer worker-model selector, and a live worker context indicator.

Ideal for hybrid setups—such as using a strong cloud model for planning and verification while delegating coding and command execution to a local or faster model.

Features

Strict role separation: The Orchestrator runs in read-only mode and cannot modify files or execute shell commands; the Worker has the full coding toolset but cannot spawn subagents.

One worker at a time: The bundle sets `maxActiveSubagents: 1` on the Host's `subagent` plugin, so at most one worker can be live per subagent tree. A second spawn attempt is rejected by the runtime (ACTIVATION_LIMIT_REACHED) until the active worker finishes. Because this is set on the Host plugin, it applies profile-wide, not just to Orchestrator sessions; it is a compositional default that you can override in your plugin settings.

Composer worker-model selector: A compact menu next to the main model selector lets you pick a separate model for new workers (or inherit the orchestrator's model).

Worker context indicator: A ring and percentage showing remaining context for the active or most recent worker, with a per-worker token breakdown on hover.

Built-in localization: Supports English, Russian, and Chinese UI copy.

Presets

Orchestrator (orchestrator)

Plans the work, breaks down tasks, delegates implementation to workers, verifies results, and delivers the final report. Its prompt enforces a single-worker policy: only one worker runs at a time, and the orchestrator waits for the active worker to complete before sending the next step or starting another worker. Related steps and follow-ups reuse the same worker via `send_message`.

Available: Read-only file access and workspace search (tool-fs read-only, tool-fs-search), subagent delegation and control (subagent, tool-subagent-control), clarifying questions (ask_user_question), result presentation (present), and context compaction.

Restricted: No file writing/editing and no shell execution.

Worker (worker)

Executes delegated tasks and returns results automatically to the Orchestrator.

Available: Full filesystem and search access, bash / PowerShell (OS-dependent), background jobs (tool-jobs), web search and fetch (tool-web), skills (tool-skill), task list (todo), time context (time-context), and context compaction.

Restricted: Cannot delegate to other agents or ask the user directly.

Installation

Clone or download this repository.

Add the bundle directory as a local plugin in DeepSeek Harness (requires dsh ^0.3.0-rc.2).

Restart or refresh your session to load the presets and composer controls.

Usage

Start a new session and select the Orchestrator preset (optionally set it as default in Settings → General).

Choose your main model for the Orchestrator in the composer, and use the adjacent Worker selector to pick a model for new workers (e.g., a local model or Same as orchestrator). The Worker selector appears only in the Orchestrator preset; Standard, Chat, Minimal, and Worker sessions keep the single main model selector.

Before delegating, enable the required access mode on the orchestrator session—child permissions are inherited and fixed when a worker starts.

Send your task to the orchestrator. It will call subagent to launch a worker with the full task prompt, verify the outcome, and report back.

Delegation and acceptance

The Orchestrator prompt treats the worker's context window as small (~84k tokens). It breaks work into small, atomic steps and passes only the exact paths needed for the current step. Codebase discovery is delegated to the worker rather than performed by the Orchestrator. Related steps and follow-ups reuse the same worker via `send_message`; a new worker is spawned only for an unrelated task or when the existing worker's context is nearly full.

Delegation prompts are telegraphic bullet lists covering goal, target paths, and the exact verification command, with no code snippets. Worker answers must include the verification command and its status plus `git diff --stat`. For code-change steps, a successful build/test and a clean, scoped diff-stat are sufficient for acceptance without reading files. The Orchestrator uses read-only tools only when the worker's report is contradictory, and its final user reports stay under five concise bullets.

Delegation is serialized: the bundle's `maxActiveSubagents: 1` on the Host `subagent` plugin means only one worker can be live at a time — a second spawn is rejected by the runtime until the current worker finishes. Note that because this limit is set on the Host plugin rather than inside the preset, it applies to the whole profile, not only Orchestrator sessions; it is a compositional default you can override in your plugin settings.

Worker Context Indicator

Next to the Worker model selector in an Orchestrator session, a small ring and percentage display the remaining context of the active (or most recent) worker. Hovering over it lists all direct workers in the session with their remaining percentage and approximate token counts.

Reads the contextPressure projection of each worker session.

Appears once a worker reports token usage and a context window (for local providers, make sure the context window size is configured in DSH model settings).

Hidden in child sessions and outside the Orchestrator preset (Standard, Chat, Minimal, and Worker sessions).

Limitations

Profile-wide worker model: The composer selector updates the Host's Default Subagent model (subagent-model-selection-settings). Changes apply to all new workers across sessions, while existing workers keep their original model.

Permissions fixed at launch: Enable the access mode the worker needs on the orchestrator session before delegating.

No nested delegation: Workers cannot spawn subagents or call ask_user_question; questions and blockers are returned to the orchestrator.

Single live worker: With `maxActiveSubagents: 1` set on the Host `subagent` plugin, a worker spawn while another worker is still live is rejected by the runtime (ACTIVATION_LIMIT_REACHED). This applies profile-wide because it is a Host plugin setting, not a per-session preset value; override it in your plugin settings if you need parallel workers.

Preset editing: Presets are configured in cordis.patch.yml within this bundle (the Web preset page is read-only).

Composer width: In an Orchestrator session the Worker selector stretches over the free space after the access chip and yields its own label and model name when space runs out, so the main model name is not collapsed into the icon-only model trigger.
