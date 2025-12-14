# Regulatory & DPO Review Checklist

## 1. Governance
- [ ] Assign Data Protection Officer (or delegate) with contact info.
- [ ] Document processing purposes for each AI feature (Explain Results, Treatment Options, Symptom Summary, Chat).
- [ ] Maintain record of processing activities (RoPA) referencing MySQL tables and third-party providers.

## 2. Legal Basis & Consent
- [ ] Map each data category to legal basis (HIPAA treatment vs. GDPR consent).
- [ ] Store consent timestamps and version IDs in `consents` table.
- [ ] Provide withdraw mechanism in-app; propagate to API caches immediately.

## 3. Data Minimization & Retention
- [ ] Limit prompts to structured values (lab metrics, stage) when possible.
- [ ] Redact identifiers before provider calls/logging.
- [ ] Define retention schedule (30 days AI logs, 7 years medical data) and implement purge scripts.

## 4. Security
- [ ] Enforce TLS (HTTPS) end-to-end; block plain HTTP.
- [ ] Enable database encryption at rest or disk-level encryption on XAMPP host.
- [ ] Rotate API keys (`HF_API_KEY`) quarterly; store in secrets manager.
- [ ] Add rate limiting + anomaly detection on AI endpoints.

## 5. Vendor & Data Processing Agreements
- [ ] Execute BAA/DPA with HuggingFace or chosen LLM vendor.
- [ ] Confirm data residency / storage policies (US/EU) align with user base.
- [ ] Review vendor SOC2/ISO27001 evidence.

## 6. Risk Assessments
- [ ] Complete Data Protection Impact Assessment (DPIA) for AI usage.
- [ ] Run clinical safety review for each AI output type; capture sign-off.
- [ ] Maintain red-team prompt log and remediation actions.

## 7. User Rights & Transparency
- [ ] Update Privacy Policy + AI Transparency page with new flows.
- [ ] Provide export/delete functionality covering AI logs.
- [ ] Surface limitations & non-medical advice disclaimers near every AI response.

## 8. Incident Response
- [ ] Extend incident playbook to include AI misuse or hallucination events.
- [ ] Set up on-call escalation tree; include DPO notification timelines.
- [ ] Test tabletop exercise quarterly.

## 9. Documentation & Evidence
- [ ] Store this checklist, DPIA, and audits in shared compliance repo.
- [ ] Version control policies; tag releases used for audits.
- [ ] Capture screenshots / logs as evidence for each completed item.
