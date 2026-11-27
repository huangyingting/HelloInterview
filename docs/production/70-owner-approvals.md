# 70 - Owner approvals (2026-11-27)

The maintainer and owner (@huangyingting) approved the open decisions in
[#10](https://github.com/huangyingting/HelloInterview/issues/10) (managed AI)
and [#12](https://github.com/huangyingting/HelloInterview/issues/12)
(community), plus peer practice, in the working session of 2026-11-27. This
record states exactly what was approved so it can be reviewed and amended. It
covers the **invite-only private beta** only; a public launch needs a new
record.

## Managed AI (#10)

| Decision | Approved value |
|---|---|
| Provider and resource | Azure OpenAI resource `icsuaaije`, shared with the owner's ReadWise project |
| Model | Deployment `gpt-6.1-sol`, revision `gpt-6.1-sol-2026-09-29`, API version `2025-04-01-preview` |
| Authentication | Entra ID (`AZURE_OPENAI_AUTH=entra`). The operated service uses a service principal certificate or a managed identity with **Cognitive Services OpenAI User**; Azure CLI identities are for operators only |
| Prompt and input policy | `sandbox-ai-input-v2`: examiner, project and tutor v2 prompts; server-side quote verification; 64 KiB input bound; 4,000 output tokens |
| Consent wording | "Your saved answer, the exercise and its rubric are sent to Azure OpenAI (gpt-6.1-sol) to grade it. The studio keeps this request with your saved work and deletes it when you delete the work or your account." Each request still needs explicit acknowledgment |
| Operation weights | tutor 1, feedback 2, mock 2, project 3 units |
| Allowance and ceilings | 100 units per member per original-calendar month; global cost ceilings of US$2 per UTC day and US$20 per month; concurrency 2 globally and 1 per member; 5-minute maximum queue age |
| Quality evidence | `/evaluation`: AI examiner at 92% within-one-step agreement and weighted kappa 0.68 on the seed set, plus a live end-to-end interview on 2026-11-27 |

**Still to supply (not decidable in this session):**

- Token prices from the Azure price sheet for this deployment
  (`MANAGED_AI_INPUT_PRICE_*`, `MANAGED_AI_OUTPUT_PRICE_*`).
  The live tests used placeholder prices.
- The operated identity (service principal or managed identity) and its role
  assignment.
- Confirmation in the Azure portal of the resource's data-handling settings
  (abuse monitoring and retention) matching the consent wording.

## Community and peer practice (#12)

| Decision | Approved value |
|---|---|
| Moderation staffing | During the invite-only private beta, the owner moderates through the existing MFA staff roles (reports, appeals, restrictions, spam triage) |
| Managed writing | `COMMUNITY_WRITES_ENABLED=true` for the private beta |
| Peer practice | `PEER_PRACTICE_ENABLED=true` for the private beta: peer reviews and live peer mocks, with reporting and automatic pair blocking |
| Retention semantics | As implemented and documented: owner deletion produces non-repliable tombstones ([39](39-recoverable-owner-comment-deletion.md)); moderation and appeal evidence is minimized ([40](40-mfa-community-reports-moderation.md), [41](41-community-appeals-status-admission.md)); account deletion cascades to reports, reviews and sessions; peer content is included in owner exports |
| Restriction appeals | The existing in-app appeal policy ([43](43-reviewed-expiring-community-restrictions.md)) is approved for the private beta |

**Still open as engineering or operations:** external restriction notices by
email (this needs the account mail worker and Resend configured), and the
operated moderation routine, including how often the owner reviews the queue.

## Deployment changes made with this record

- `deploy/azure-vm/service.env.example` enables community writing, peer
  practice and managed AI with Entra ID, leaving the secrets and prices above
  empty. Preflight and startup fail until they are set.
- `deploy/azure-vm/interview-studio-ai-worker.service` runs
  `dist-server/ai/cli.js worker` with the same container hardening as the
  other workers. The installer installs it disabled, like the other units.

Rolling these out to the operated VM, and enabling the AI worker unit there,
is an operator action on that host; it was not performed from the development
machine.
