/**
 * Host half of the preset bundle. It supplies the two selectable persona
 * prompts and hides the orchestrator's Todo tool while the reuse policy is on.
 */
import Schema from '@deepseek-ai/schemastery'
import { ORCHESTRATOR_PROMPTS, WORKER_PROMPTS } from './prompts.js'

export const inject = ['systemPrompt', 'tools', 'agents', 'agentPresets']

export const Config = Schema.object({
  mode: Schema.union(['reuse', 'fresh']).default('reuse').volatile(),
})

const ORCHESTRATOR_PRESET = 'orchestrator'

function currentMode(config) {
  return config.mode.get() === 'fresh' ? 'fresh' : 'reuse'
}

export function apply(ctx, config) {
  // The switch lives in the composer's model menu; suppress a duplicate
  // auto-generated settings page for the same field.
  ctx.inject(['settings'], child => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber))
  })

  ctx.effect(
    () => ctx.systemPrompt.variable('orchestrator_presets_prompt', () => ORCHESTRATOR_PROMPTS[currentMode(config)]),
    'orchestrator-presets: orchestrator prompt',
  )
  ctx.effect(
    () => ctx.systemPrompt.variable('orchestrator_presets_worker_prompt', () => WORKER_PROMPTS[currentMode(config)]),
    'orchestrator-presets: worker prompt',
  )

  // `tool-todo` stays in the orchestrator preset so the previous policy can
  // expose it. In reuse mode a per-agent mask removes it from that agent's
  // tool schemas and execution surface. Worker agents are never masked.
  const masks = new Map()
  let refreshing = false
  let disposed = false
  const isOrchestrator = agent => ctx.agentPresets.presetForSession(agent.session) === ORCHESTRATOR_PRESET

  const refresh = () => {
    if (refreshing || disposed) return
    refreshing = true
    try {
      if (currentMode(config) === 'fresh') {
        for (const dispose of masks.values()) dispose()
        masks.clear()
        return
      }
      for (const [agent, dispose] of masks) {
        if (isOrchestrator(agent)) continue
        dispose()
        masks.delete(agent)
      }
      for (const agent of ctx.agents.list()) {
        if (!isOrchestrator(agent) || masks.has(agent)) continue
        masks.set(agent, agent.ctx.tools.restrict({ deny: ['todo_write'] }))
      }
    } finally {
      refreshing = false
    }
  }

  ctx.effect(
    () => () => {
      disposed = true
      for (const dispose of masks.values()) dispose()
      masks.clear()
    },
    'orchestrator-presets: mode tool masks',
  )
  ctx.on('agent/created', () => {
    refresh()
    return undefined
  }, { global: true })
  ctx.on('tools/change', refresh, { global: true })
  ctx.on('loader/volatile-update', refresh)
  ctx.on('agent/disposed', ({ agent }) => {
    const dispose = masks.get(agent)
    masks.delete(agent)
    dispose?.()
  }, { global: true })

  // A step captured before the switch can still ask for todo_write. Refuse it
  // in reuse mode; the next step's schema no longer offers it.
  ctx.effect(
    () => ctx.tools.guard(exec => (
      exec.name === 'todo_write'
      && exec.agent !== undefined
      && currentMode(config) === 'reuse'
      && isOrchestrator(exec.agent)
        ? { reason: 'todo_write is disabled for the orchestrator in the reuse delegation mode.' }
        : undefined
    )),
    'orchestrator-presets: todo guard',
  )

  refresh()
}
