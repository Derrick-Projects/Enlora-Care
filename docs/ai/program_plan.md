# AI Program Plan

## 1. Data Inventory & Privacy Requirements
| Category | Fields / Examples | Source | Storage | Privacy Controls |
| --- | --- | --- | --- | --- |
| Account & Identity | name, email, hashed password, session id | `users`, PHP session | MySQL (`users`), PHP session store | HTTPS, salted hashes, HttpOnly cookies |
| Consents & Privacy Settings | ai_consent, health_data_consent, ack_risks, privacy toggles | onboarding forms, `consents`, `privacy_settings` | MySQL tables | Explicit opt-in/out, consent timestamps, API checks before AI usage |
| Clinical Tracking | appointments, symptoms, PRO reports, medications, telehealth notes, onboarding details | React forms, API endpoints in `api/*` | MySQL tables per feature | Access control by `user_id`, deletions cascade, limit PHI in frontend storage |
| AI Prompts & Responses | explain_results inputs, treatment options context, chat history | Frontend widgets, `api/ai/*` | `ai_requests`, `ai_feedback` tables (new) | Mask identifiers before persistence, retention window (30 days default), encryption at rest if available |
| Analytics & Logs | server logs, AI call metrics | PHP logging, future monitoring stack | Files / observability backend | Remove PHI, rotate logs, restrict access |

**Privacy requirements**
- Collect only minimum PHI needed for each AI feature; prefer structured lab values over free text.
- Enforce consent gate (`ai_consent=1`) before touching AI endpoints; fail closed by default.
- Redact obvious identifiers (names, email, phone, MRN) from prompts sent to third parties; log masked versions only.
- Provide data lifecycle policy: prompts/responses retained 30 days for safety review, then purged.
- Offer export/delete-on-request path to meet GDPR/CCPA.

## 2. AI Architecture & Infra (Models, Embeddings, DBs)
- **Provider abstraction** already lives under `api/ai/providers/*`; extend to support:
  - Ollama local runtime (current default `mistral`).
  - Optional HuggingFace Inference fallback (`meta-llama/Llama-3-8b-Instruct`).
  - Optional Azure OpenAI or local GGUF runner for on-prem mode.
- **Feature flag stack**: `.env` keys `AI_ENABLED`, `AI_PROVIDER`, `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, `HF_API_KEY`, `HF_MODEL`, `AI_MOCK_MODE`.
- **Pipelines**
  1. Stage 1 Explain Results: structured inputs (PSA, Gleason, staging) -> templated prompt -> provider -> validation -> response card.
  2. Stage 2 Treatment Options (pros/cons only) similar path with stronger compliance checks.
  3. Chat / FAQ: short rolling context, RAG augmentation when knowledge base ready.
- **Embeddings / KB** (Phase 2):
  - Use sentence-transformers (e.g., `all-MiniLM-L6-v2`) to embed curated FAQ PDF/HTML into SQLite/pgvector table.
  - Provide retrieval microservice or PHP integration via CLI.
- **Storage additions**: `ai_requests`, `ai_feedback`, future `ai_redactions` (optional) for audit.

## 3. Backend API Changes & Schema Updates
- Implement moderation/redaction middleware (`ai/moderation.php`) invoked before provider calls; mask PHI tokens and capture heuristics metadata.
- Extend `ai_requests` insert code to capture `prompt_masked`, latency, token counts, HTTP status.
- New endpoints:
  - `api/ai/symptom_summary.php` (Stage 1 quick-win) taking latest PRO entries.
  - `api/ai/feedback.php` POST for thumbs-up/down + comments referencing `ai_feedback`.
- Schema updates:
  - Add `prompt_masked`, `latency_ms`, `token_in`, `token_out` columns to `ai_requests`.
  - Optional `ai_redactions` table storing removed spans for audit.

## 4. Frontend UI Changes & Prompt UX
- **ConsentScreen**: add AI toggle checkbox with copy that describes data sharing; POST to `/api/consent/save.php`.
- **Symptom Summary CTA**: button in `SymptomTracker.tsx` that calls new endpoint and displays `Dialog` with highlight cards.
- **Explain Results / Treatment**: ensure prompt builder surfaces all relevant fields (PSA, Gleason, stage, comorbidities) with validation, and shows provenance + retry option.
- **Chat Widget**: add quick-prompt chips, feedback buttons, and a privacy tooltip explaining masking.
- **Prompt UX guidelines**:
  - Use numbered bullet instructions, explicit guardrails ("Do not give medical advice; describe educational content only").
  - Tag each prompt with `context_version` to support future updates.

## 5. Safety, Compliance, and Consent Flows
1. **Preconditions**: verify authenticated session + `ai_consent=1` + no active safety flags.
2. **Moderation layer**: detect PHI/PII, violence, self-harm, discriminatory text; block or redact before provider call.
3. **Provider call**: include safe system prompt referencing policy. Limit max tokens and temperature.
4. **Post-processing**: run regex+keyword filters (no prescriptive instructions, no diagnosis). Provide fallback or refusal message.
5. **Feedback capture**: allow users to flag harmful output; auto-disable AI for repeated violations.
6. **Audit**: log masked prompt/response, moderation decisions, consent snapshot ID.

## 6. Monitoring, Logging, Evaluation Plan
- Metrics: success/error rate per endpoint, latency, provider cost, refusal count, moderation blocks.
- Dashboards: simple Grafana/Metabase panels fed by MySQL views or pushed metrics.
- Alerting: Slack/email when error rate >5% or moderation blocks >10/hour.
- Evaluation: weekly spot-check of 20 samples, red-team prompts stored in `ai_requests` tagged `test_type='red_team'`.
- Offline quality: maintain YAML of canonical test prompts/responses; run via cron to detect regressions.

## 7. Effort, Cost, Rollout Phases
- **Phase 0 (1 week)**: migrations, consent UI, moderation middleware. Cost: engineering only.
- **Phase 1 (2 weeks)**: Explain Results + Treatment Options live with local Ollama (Mistral) to avoid per-token cost; optional HF fallback (~$0.0007/token) for demos.
- **Phase 2 (3 weeks)**: Symptom Summary + RAG FAQ, add embeddings infra (Azure VM ~$120/mo) + storage.
- **Phase 3 (ongoing)**: Monitoring, red-team automation, clinical review board; budget for compliance consulting (~$5k).

## 8. Prioritized AI Modules for Hackathon MVP
1. Explain My Results (already functional mock; wire to Ollama for demo, HF fallback optional).
2. Treatment Options pros/cons (Stage 2 prototype done).
3. Symptom Summary quick-win.
4. FAQ Chat (current widget) with curated KB fallback.
5. Medication reminder coach (stretch).

## 9. Feature Roadmap & Sprint Plan
- **Sprint 1**: Consent UI, AI logging, moderation middleware, Ollama wiring.
- **Sprint 2**: Explain Results + Treatment Options integration, frontend polish, feedback capture.
- **Sprint 3**: Symptom Summary endpoint + UI, RAG scaffold, analytics dashboards.
- **Sprint 4**: Visual regression coverage, user testing, compliance checklist, go/no-go review.

## 10. Wireframe Notes (Symptom Summary + FAQ Chat)
- **Symptom Summary Dialog**: floating action button on Symptom Tracker -> dialog with stacked cards: "Top Trends", "Clinician Talking Points", "Next Questions for Care Team". Include download/share icons.
- **FAQ Chat Panel**: two-column layout on Education page; left column quick topics list, right column chat transcript with AI badge, feedback buttons, and safety disclaimer footer.
