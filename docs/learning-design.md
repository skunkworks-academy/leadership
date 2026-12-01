# Leadership learning design

## Status and scope

**Content revision:** 0.1.0, authored 1 December 2026. **Readiness:** open learning preview / pilot curriculum. Independent subject-matter expert (SME) review and pilot delivery validation are outstanding.

The four programmes introduce practical leadership capabilities through original Skunkworks scenarios. They do not reproduce Training Industry's proprietary programmes, competency models or certification schemes. The Microsoft Copilot programme is an independent Skunkworks course, not an official Microsoft course or certification. No vendor endorsement, accreditation, ISO certification, formal accessibility conformance, guaranteed business benefit or production integration is claimed.

The `reviewedOn` field in `content/programmes.json` records the date used for authoring and reference checks. It does **not** mean that an external SME, assessor or accreditation body has signed off the curriculum. Proposed delivery, learning-design and assessor responsibilities must be assigned before a facilitated pilot is sold or scheduled.

The public package contains learner-facing teaching, fictional worked examples, exercises, process models, formative feedback and proposed capstone rubrics. The public website is not a secure learning management system (LMS). A publicly visible question or model answer cannot function as a controlled examination.

## Programme blueprints

| ID | Programme and intended learner | Prerequisites | Capability and evidence | Guided estimate |
|---|---|---|---|---:|
| SWL-AI-101 | AI for Business Leaders; business owners, department heads and managers | Familiarity with an operational workflow and basic arithmetic | Select a use case, evaluate a business case and prepare a controlled pilot | 165 minutes |
| SWL-AIG-201 | AI Governance and Responsible AI; sponsors, assurance leads and operational owners | Basic risk concepts; SWL-AI-101 or equivalent practical knowledge recommended | Assign authority, evaluate harms and rehearse operational response | 165 minutes |
| SWL-M365-101 | Microsoft Copilot for Leadership; managers, executives and programme leads | Familiarity with documents; an approved Copilot account is optional | Prepare a source-bounded briefing, verify it and design a team practice routine | 155 minutes |
| SWL-DTL-201 | Digital Transformation Leadership; sponsors, programme managers and service owners | Familiarity with a workflow, counts, time and costs | Define an outcome, design operating change and assess benefit evidence | 165 minutes |

Each programme adds an estimated **60-90 minutes for capstone preparation**. Estimates are authoring assumptions, not measured completion times or a multi-day delivery commitment. A 45-60 minute module allows approximately 10-15 minutes for reading and the worked example, 20-30 minutes for an artefact-producing exercise, and 10-15 minutes for review, feedback and reflection. Facilitated discussion or applying the method to a complex organisation can take longer. Record actual participant experience during the pilot and revise estimates accordingly.

All programmes use British/South African English. Activities can be completed with a document editor or notebook and a calculator. There is no requirement to buy a product, purchase a licence, change permissions, access a production system or send a real customer message.

## Content structure and navigation contract

`content/programmes.json` is the editable curriculum source. It contains four unique programme IDs, four programme slugs and three ordered module records per programme. Every module has its own stable relative slug; the site generator composes these into separate navigable pages. The implementation must provide a course overview, module table of contents, breadcrumbs and previous/next/return links. It must not collapse the curriculum into a single long page.

Each module supplies:

- Observable learning objectives and an explicit prerequisite.
- Three explanatory paragraphs, a fictional worked example and a distinct process or decision model.
- A bounded practical exercise, required artefacts and observable success criteria.
- Common pitfalls, one formative multiple-choice question with explanatory feedback, and a reflection prompt.
- Descriptive links to current primary references.

The process models are original teaching aids. They are not screenshots of a live system and must not be presented as verified product interfaces. The governance course explicitly explains that NIST's core functions are continuing risk-management activities, not a sequential four-step certification checklist. The renderer must preserve that distinction.

## Outcome-to-evidence and capstone mapping

| Outcome | Module | Observable learner evidence | Principal capstone criterion |
|---|---|---|---|
| AI-LO1 | Choose a valuable business problem | Bounded opportunity brief, baseline and non-AI alternatives | Problem and alternatives, 25% |
| AI-LO2 | Test quality, cost and value | Scorecard, reproducible capacity estimates and decision | Evaluation and calculations, 30% |
| AI-LO3 | Lead a controlled pilot | Pilot charter, decision rights, support and stop conditions | Accountability and safeguards, 30% |
| AIG-LO1 | Assign AI accountability | Inventory entry, action boundary and decision-rights table | Scope and accountability, 25% |
| AIG-LO2 | Evaluate harms and controls | Synthetic challenge set and risk-control-test register | Risk and control evidence, 35% |
| AIG-LO3 | Monitor, respond and reassess | Response playbook and authorised resumption criteria | Operational response, 25% |
| M365-LO1 | Establish a safe leadership workspace | Permitted-input and audience boundaries; unanswered environment questions | Information boundary, 25% |
| M365-LO2 | Create and verify a decision brief | Original prompt, claim ledger and verified output | Verification, 35%; briefing quality, 25% |
| M365-LO3 | Build team adoption and review | Reusable working aid, practice cycle and measurement plan | Adoption design, 15% |
| DTL-LO1 | Define the business outcome | Workflow map, baseline definition and balancing measure | Outcome and baseline, 25% |
| DTL-LO2 | Design the operating change | Responsibility table, dependency roadmap and fallback | Operating change, 30% |
| DTL-LO3 | Measure benefits and adapt | Benefits scorecard, calculations and evidence-led decision | Benefit analysis, 30% |

The remaining AI and governance criteria assess decision quality/transparency at 15% each. The remaining transformation criterion assesses decision and learning at 15%. The complete rubric is stored with each programme, and its weights total 100. Learners should receive the rubric before starting the capstone.

## Assessment design and integrity

The twelve in-page questions are **formative retrieval practice**. Their answers and feedback are intentionally public. They are not protected summative questions, identity checks or evidence of course completion. A successful browser interaction must not trigger an accredited award or imply a learner has demonstrated workplace competence.

Each programme proposes a **70% human-reviewed capstone threshold** for a future facilitated pilot. This threshold requires SME and assessor calibration. It is a design proposal, not an existing Academy accreditation policy. Before delivery, the appointed assessor should agree scoring examples and test whether the rubric reliably separates adequate from inadequate evidence.

For each weighted criterion, an assessor can use the following proposed anchors and multiply the awarded fraction by its weight:

| Evidence level | Proposed fraction of criterion weight | Observable anchor |
|---|---:|---|
| Missing or unsafe | 0% | Required artefact is absent, contradictory, fabricated or unsafe. |
| Partial | 50% | Some relevant content exists, but important assumptions, checks or responsibilities are missing. |
| Sufficient | 75% | The artefact supports the stated decision, is internally consistent and meets the task's acceptance criteria. |
| Strong | 100% | The artefact is reproducible, considers material alternatives and limitations, and clearly justifies the decision. |

Critical concerns must be remediated irrespective of the aggregate score. Examples include confidential information in public evidence, fabricated commitments, missing suspension authority, unsupported compliance claims, incorrect material calculations or a workflow with no usable fallback. Programme-specific remediation is included in the curriculum data. Ask the learner to correct the work and explain whether the correction changes their recommendation.

No secure submission service, assessor appointment, identity assurance, grade audit trail, progress service or credential issuance is implemented by this content package. If these are added later, place learner submissions and controlled assessment materials behind verified server-side access controls. A client-side hide/show control on a public static page does not protect them.

## Facilitator preparation and delivery

Before a pilot, the proposed learning-design owner should appoint an SME with current business/technical experience for each relevant subject. The facilitator should read the complete learner route, independently verify the calculations below, and rehearse the exercises using only fictional material. Confirm the actual source of truth for Academy registration, support and assessment services rather than assuming a link provisions anything.

| Programme | Preparation | Debrief questions and common misconceptions |
|---|---|---|
| AI for Business Leaders | Prepare a blank opportunity brief, scorecard and charter; calculate both adoption scenarios independently. | Did the learner compare a non-AI option? Was verification time included? Who decides whether released hours become a business benefit? |
| AI Governance and Responsible AI | Prepare synthetic ordinary, incomplete, conflicting and out-of-scope tickets; rehearse an escalation. | Is the control merely planned, actually implemented or tested? Who can pause use? Which questions require a qualified specialist? |
| Microsoft Copilot for Leadership | Prepare the supplied synthetic quarterly facts and the deliberately faulty statement; provide a paper-based route to every activity. | Which claims are sourced, calculated, interpreted or invented? Was the unconfirmed forecast preserved? Does the environment question remain unanswered? |
| Digital Transformation Leadership | Prepare the five booking durations and the fictional rework scenario; show an example dependency map. | Is the target an output or an outcome? Does the new workflow resolve the constraint? Were benefits double-counted? |

Suggested facilitation pattern: ask the learner to make a decision before showing the worked example; compare their evidence with the example; allow a revision; then ask what changed and why. The example is one defensible response, not a reason to require identical wording or disregard another well-supported approach.

Give participants accessible written instructions and sufficient time to explain their evidence. Read visual model relationships aloud when needed. Offer the same task without an AI account. Do not penalise a participant for declining an unsafe real-data demonstration or for choosing a justified non-AI solution. Do not turn group activity logs into employee performance rankings.

## Numerical checks used in the teaching examples

All values below are fictional scenario inputs, not Skunkworks prices, customer results or market evidence.

| Scenario | Calculation | Interpretation and limit |
|---|---|---|
| AI capacity, 75% adoption | 480 × [10 - (5 + 1)] ÷ 60 × 0.75 - 4 = 20 hours/month | Estimated released capacity; not realised cash savings and excludes tool costs. |
| AI capacity, 50% adoption | 480 × 4 ÷ 60 × 0.50 - 4 = 12 hours/month | Sensitivity case using the same boundary and oversight assumption. |
| Quarterly revenue change | (R2.7m - R2.4m) ÷ R2.4m × 100 = 12.5% | Corrects an intentionally faulty 25% claim; does not explain causation. |
| Booking lead-time median | Ordered values 4, 6, 8, 12, 20 days: middle value = 8 days | Small synthetic example; the long wait still needs investigation. |
| Avoided rework estimate | (8 - 4) cases × R300/case = R1,200/month | Estimated avoided rework cost on the stated 100-booking sample. |
| Recurring-cost gap | R1,200 - R2,500 = -R1,300/month | Incomplete financial scenario; implementation costs excluded, no causation or positive ROI established. |

## Source and version register

Primary sources were checked during authoring on **1 December 2026**. The course explains stable concepts and directs the learner to current documentation for changing product behaviour. It avoids licence prices, specific entitlement promises and brittle interface instructions. A reference supports the relevant concept; it does not endorse this curriculum or verify an organisational implementation.

| Primary reference | Use in this curriculum |
|---|---|
| [NIST AI Risk Management Framework overview](https://www.nist.gov/itl/ai-risk-management-framework) | Voluntary framework scope and contextual risk-management questions. |
| [NIST AI RMF 1.0](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf) | GOVERN, MAP, MEASURE and MANAGE as continuing functions, not a certification checklist. |
| [NIST AI RMF Playbook](https://airc.nist.gov/airmf-resources/playbook/) | Suggested actions as a reference for original control, evaluation and response exercises. |
| [Microsoft Copilot overview](https://learn.microsoft.com/en-us/copilot/plan/copilot-overview) | Experiences vary by grounding, integration, configuration and licensing. |
| [Microsoft Copilot data, privacy and security](https://learn.microsoft.com/en-us/copilot/plan/microsoft-365-copilot-privacy) | Existing information permissions and the need to review an approved work context. |
| [Microsoft Copilot web-search data handling](https://learn.microsoft.com/en-us/copilot/microsoft-365/manage-public-web-access) | Distinguishing web and organisational sources during verification. |
| [Microsoft Copilot prompt defence in depth](https://learn.microsoft.com/en-us/copilot/microsoft-365/copilot-prompt-defense-in-depth) | Layered protections and caution about instructions embedded in source content. |
| [Cloud Adoption Framework strategy](https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/strategy/) | Connecting technology decisions to measurable business objectives. |
| [Motivations, mission and objectives](https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/strategy/motivations) | Clear measures, accountability and continuing review. |
| [Planning and operating accountability](https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/plan/azure-adoption-planning) | Operating responsibilities and preparation as a reference for original service-change exercises. |

Microsoft's retrieved documentation uses Microsoft Copilot and Microsoft Copilot Chat terminology, with some Microsoft 365 labels retained during transition. The title “Microsoft Copilot for Leadership” and capability-focused exercises avoid promising a particular licence, interface, agent or tenant capability.

## Information handling and evidence retention

Use fictional, synthetic or sufficiently anonymised material for practice. Do not paste employee records, client contracts, credentials, board packs or incident evidence into the public repository or learner page. A scenario label must remain visible so invented facts are not mistaken for customer outcomes or observed product output.

Keep local practice artefacts in an organisation-approved location. The appointed delivery owner must establish the purpose, access, retention, deletion and jurisdiction requirements before collecting real learner work. This document does not invent a retention period or purport to settle POPIA, GDPR, employment-law or sector-specific obligations. Questions that depend on legal context require the organisation's qualified advisers.

At the end of an exercise, close any optional approved AI session according to the organisation's practices, remove temporary synthetic copies when no longer needed and keep only the agreed learning evidence. Do not delete live operational or incident evidence under the guise of exercise cleanup. No customer or employee information should enter a GitHub Pages build.

## Maintenance and outstanding release evidence

The proposed content owner should review references before every facilitated cohort, after a material vendor change and when pilot feedback identifies a defect. Increment the content revision when changing learning outcomes, scenario data, assessment criteria or material product facts. Retain the previous revision and record the reason for the change. Stable course IDs and slugs should be preserved unless a planned migration is documented.

| Gate | Current content-package position | Evidence still required |
|---|---|---|
| Original curriculum | Four programmes and twelve modules authored. | Independent SME review for accuracy, depth and audience fit. |
| Assessment | Twelve public formative checks and four proposed weighted rubrics. | Assessor calibration, approved thresholds and secure submission process if formal assessment is offered. |
| Duration | Author estimates with explicit activity assumptions. | Timed pilot observations and accessibility adjustments. |
| References | Primary documentation checked at authoring. | Pre-cohort recheck and event-driven maintenance. |
| Accessibility | Plain text, explicit models, alternative paper activities and no compulsory paid tool. | Rendered keyboard, responsive, contrast and assistive-technology verification by the implementation owner. |
| Integration | Structured editable data and stable relative slugs. | Built routes, shared shell, discovery, links, registration and source-to-page assertions. |
| Release | Authored preview only. | Repository CI, authorised merge, deployment and live verification; each state reported separately. |

No checklist entry establishes conformance on its own. Source validation, rendered-page tests, real delivery evidence and authorised operational controls address different questions and must remain distinguishable.

## Changelog

- **0.1.0 — 1 December 2026:** Authored four original leadership learning previews, twelve independent module records, twelve formative checks and four capstone rubrics; added source register, facilitator guidance, traceability and explicit readiness limits.
