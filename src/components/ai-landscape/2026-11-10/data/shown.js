// The claims of the fact base that this snapshot's page shows: what facts.json carries, so a button can name its claim by
// its id alone (view.js named()). A shown claim missing here still works, its button carries the whole proof itself; npm
// test compares the list with the built page and prints the ids that differ.
export const SHOWN = new Set(`
  aaron-api-deepseek-claim aaron-api-elevenlabs-claim aaron-api-gemini-claim aaron-api-huggingface-claim
  aaron-arrow-coder-to-context-claim aaron-arrow-coder-to-gpu-claim aaron-arrow-coder-to-plan-claim
  aaron-arrow-coder-to-repo-rules-claim aaron-arrow-coder-to-repos-claim aaron-arrow-coder-to-secrets-claim
  aaron-arrow-coder-to-skills-claim aaron-arrow-coder-to-storage-claim aaron-arrow-coder-to-team-claim
  aaron-arrow-hosting-to-deepseek-claim aaron-arrow-hosting-to-storage-claim aaron-arrow-repos-to-hosting-claim
  aaron-arrow-you-to-router-claim aaron-arrow-you-to-team-claim aaron-coder-claim aaron-compute-claim
  aaron-context-claim aaron-frame-claim aaron-gpu-claim aaron-hosting-claim aaron-model-claim
  aaron-opinion-pick-by-output-claim aaron-plan-chatgpt-claim aaron-plan-claude-claim aaron-plan-xai-claim
  aaron-repo-rules-claim aaron-repos-claim aaron-router-claim aaron-secrets-claim aaron-skills-claim
  aaron-storage-claim aaron-team-claim aaron-you-claim anthropic-agent-access anthropic-agent-always-on
  anthropic-agent-approvals anthropic-agent-computer anthropic-agent-delegates anthropic-agent-model
  anthropic-agent-status anthropic-best-standards-about anthropic-change-duet-invites anthropic-claude-app-about
  anthropic-claude-app-models anthropic-claude-app-tools anthropic-claude-code-compute
  anthropic-claude-code-default anthropic-claude-code-delegation anthropic-claude-code-harness
  anthropic-claude-code-interface anthropic-claude-code-memory anthropic-claude-code-projects
  anthropic-claude-code-tools anthropic-claude-in-chrome-about anthropic-cloud-gui anthropic-computer-use
  anthropic-cowork-about anthropic-cowork-delegation anthropic-cowork-harness anthropic-cowork-sandbox-about
  anthropic-duet-interface anthropic-duet-memory anthropic-duet-router anthropic-duet-tools
  anthropic-duet-voice-about anthropic-elsewhere anthropic-haiku-5-5-about anthropic-memory
  anthropic-myth-cowork-truth anthropic-mythos-5-2-about anthropic-opus-5-5-about anthropic-plan-api
  anthropic-plan-at-limit anthropic-plan-limits anthropic-plan-pro-about anthropic-plan-third-party
  anthropic-plan-third-party-exception anthropic-runs-other-models anthropic-sonnet-5-5-about
  anthropic-standard-mcp anthropic-video-model anthropic-voice-kind anthropic-voice-tools arch-agnostic-summary
  arch-billing-summary arch-caveat-coordination arch-caveat-security arch-caveat-tokens arch-deepseek-subagents
  arch-openclaw-workers arch-plumbing-a2a-about arch-plumbing-agents-md-about arch-plumbing-copilot-about
  arch-plumbing-deepseek-harness-about arch-plumbing-gateways-about arch-plumbing-mcp-about
  arch-plumbing-open-responses-about arch-plumbing-skills-about arch-proof-gpu-price arch-proof-humans-needed
  arch-proof-notion-memory arch-proof-r2-price arch-proof-secrets-leak arch-proof-skills-on-demand
  arch-rule-keys-outside arch-rule-router-dispatches arch-rule-state-apart arch-rule-watchdog
  arch-rule-workers-silent arch-trend-credits arch-trend-meter arch-trend-one-pool arch-trend-portability
  best-caveat-arena-mirror best-caveat-boards-lag best-caveat-leader-changed best-caveat-model-not-product
  google-agent-access google-agent-always-on google-agent-approvals google-agent-delegates google-agent-model
  google-agent-status google-ai-mode-about google-ai-mode-model google-ai-overviews-about
  google-android-xr-glasses-about google-antigravity-gpt-oss google-antigravity-harness
  google-antigravity-interface google-antigravity-models google-antigravity-remote-vm-about
  google-antigravity-subagents google-antigravity-swarm google-antigravity-tools google-antigravity-voice
  google-app-models google-carbon-price google-change-jules google-change-spark-rename google-computer-use
  google-connectors google-elsewhere google-enterprise-claude google-gemini-3-8-flash-about
  google-gemini-4-argon-about google-gemini-app-about google-gemini-in-chrome-about google-gemini-live-about
  google-gemini-notebook-about google-image-architecture google-image-lineage google-imagen-about
  google-interop-import-claude-code-about google-interop-import-codex-about google-interop-import-cursor-about
  google-jules-about google-jules-model google-jules-vm google-memory google-myth-one-agent-truth google-plan-api
  google-plan-at-limit google-plan-limits google-plan-pro-about google-plan-third-party google-runs-other-models
  google-search-moat google-standard-mcp google-tasks-compute google-tasks-harness google-tasks-interface
  google-tasks-tools google-tension-churn google-veo-3-1-about google-video-model google-voice-acts
  google-voice-calls-tools google-voice-search-live-about meta-agent-access meta-agent-always-on
  meta-agent-approvals meta-agent-computer meta-agent-delegates meta-agent-model meta-change-devices
  meta-computer-use meta-conductor-about meta-confidential-vm-about meta-elsewhere meta-flagship
  meta-interop-import-claude-about meta-interop-import-codex-about meta-interop-openrouter-about
  meta-interop-reads-claude-about meta-interop-wonder-claude-code-about meta-interop-wonder-codex-about meta-mcp
  meta-memory meta-meta-ai-about meta-meta-ai-voice-tools meta-muse-charm-about meta-muse-charm-voice
  meta-muse-code-compute meta-muse-code-delegates meta-muse-code-harness meta-muse-code-interface
  meta-muse-code-memory meta-muse-code-models meta-muse-code-tools meta-muse-ember-about meta-muse-harness
  meta-muse-interface meta-muse-spark-1-3-about meta-muse-tools meta-muse-voice-about meta-myth-1-truth
  meta-myth-2-truth meta-myth-4-truth meta-myth-5-truth meta-open-weights meta-plan-api meta-plan-at-limit
  meta-plan-free-about meta-plan-limits meta-plan-third-party meta-runs-other-models meta-standard-mcp
  meta-voice-acts openai-agent-access openai-agent-always-on openai-agent-approvals openai-agent-computer
  openai-agent-delegates openai-agent-model openai-atlas-about openai-chatgpt-about openai-chatgpt-voice-about
  openai-chatgpt-work-about openai-codex-cloud-about openai-codex-default openai-codex-harness
  openai-codex-interface openai-codex-memory openai-codex-subagents openai-codex-tools openai-computer-use
  openai-connectors openai-dots-interface openai-dots-memory openai-dots-router openai-dots-starts-codex
  openai-dots-starts-work openai-dots-tools openai-dots-voice-calls openai-dots-your-computers openai-elsewhere
  openai-gpt-6-1-sol-about openai-gpt-6-1-terra-about openai-gpt-6-instant-about openai-gpt-realtime-2-1-about
  openai-interop-claude-plugins-about openai-interop-import-claude-about openai-interop-import-cursor-about
  openai-myth-codex-app-truth openai-myth-diffusion-truth openai-plan-api openai-plan-at-limit openai-plan-limits
  openai-plan-pro-about openai-plan-third-party openai-runs-other-models openai-sdk openai-video-model
  openai-voice-acts openai-voice-chatgpt-about openai-voice-delegates xai-agent-access xai-agent-always-on
  xai-agent-approvals xai-agent-computer xai-agent-delegates xai-agent-model xai-agent-other-vendors
  xai-change-grok-4-8 xai-computer-use xai-connectors xai-cursor-about xai-cursor-cloud-agents-about
  xai-cursor-cloud-agents-model xai-cursor-third-party xai-cursor-voice-about xai-elsewhere
  xai-grok-4-7-fast-about xai-grok-4-8-about xai-grok-app-about xai-grok-app-voice-about
  xai-grok-bot-cursor-delegate xai-grok-bot-drives-claude-code xai-grok-bot-drives-codex xai-grok-bot-harness
  xai-grok-bot-interface xai-grok-bot-local-exec xai-grok-bot-midjourney-suno xai-grok-bot-router
  xai-grok-bot-tools xai-grok-bot-voice-about xai-grok-build-compute xai-grok-build-default
  xai-grok-build-delegation xai-grok-build-harness xai-grok-build-interface xai-grok-build-tools
  xai-grok-imagine-about xai-grok-on-x-about xai-image-architecture xai-interop-build-imports-claude-about
  xai-interop-build-reads-claude-about xai-interop-copilot-about xai-memory xai-myth-two-apps xai-plan-api
  xai-plan-at-limit xai-plan-limits xai-plan-premium-about xai-plan-third-party xai-plan-third-party-exception
  xai-runs-other-models xai-search-moat xai-standard-mcp xai-tesla-voice-about xai-voice-api-tools xai-voice-kind
`.trim().split(/\s+/));
