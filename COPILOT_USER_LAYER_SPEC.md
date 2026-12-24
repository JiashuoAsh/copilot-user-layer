# Copilot User Layer Specification

> **Status:** V6 refactor authorized and in progress; target-host acceptance not yet established
> **Architecture baseline:** orchestrator-workers for research; native-first engineering retained
> **Operational revision:** route by deliverable, coordinate only dependent workstreams, and independently challenge important decisions before adoption. Native-first engineering and mode-specific authority remain in force.
> **Last updated:** 2026-11-20
> **Primary environment:** VS Code Copilot Agent

Skill delivery revision: local adaptation v2 (2026-10-27); source and static-validation records live in `docs/skill-adaptations.md` and `docs/skill-validation.md`.

User-authorized research-exploration extension (2026-10-28): see §17. This focused interactive entry does not replace Research Investigate or the two orchestration modes.

User-authorized domain-context extension (2026-11-13): `Research Context` is a separate user-started entry for neutral cross-topic background research and maintenance; see §19. It does not select a direction or enter the autonomous research loop.

Approved R2 proposal-delivery and topic-record revision (2026-11-03) remains deployed; current rules are summarized in §6.9 and §18. Historical validation snapshots retain their scope. On 2026-11-11 the user confirmed existing behavior was already validated but not recorded; do not infer nonvalidation from old documentation gaps or invent a tool trace for that confirmation.

The [documentation index](docs/README.md) separates current rules, acceptance evidence, active discussions, and historical records.

The user authorized starting the [V6 refactor](docs/discussions/agent-collaboration-v6-architecture.md). The target file layout is in §4.2; the [V5 baseline](docs/discussions/agent-collaboration-v5.md), [R14 remediation](docs/discussions/agent-framework-remediation.md), and [v4 plan](docs/research-agent-v4-deployment.md) document earlier revisions. Roles start from the short [collaboration core](research-guides/collaboration-core.md), then read task-triggered protocol sections. [Orchestration](research-guides/orchestration.md) owns authority, scheduling and state; [task contracts](research-guides/task-contracts.md) cover lightweight dispatch and optional JSON; the [catalog](research-guides/model-routing.json) owns model bindings. The resolver is optional preflight, not a dispatcher or sandbox. No artificial call/depth quotas apply. [Acceptance evidence](docs/research-orchestration-validation.md) is version-scoped; old checks do not establish V6 host behavior or release status.

## Current agent-name and path migration

| Historical name | Current name | Current path |
|---|---|---|
| Research Orchestrator | Research Run | `agents/research/entry/research-run.agent.md` |
| Autonomous Research Orchestrator | Research Auto | `agents/research/entry/research-auto.agent.md` |
| Research Investigation Coordinator | Research Investigate | `agents/research/entry/research-investigate.agent.md` |
| Research Ideation Partner | Research Explore | `agents/research/entry/research-explore.agent.md` |

The table maps names and paths, not equivalent authority or behavior. V6 separates the user-only Investigate entry from delegated evidence work, which goes to Evidence Lead when a workstream is needed. V4's worker move and routing are historical. VS Code registration is not extrapolated to a CLI registry.

## 0. Executive Contract

This document is the single source of truth for the user's personal Copilot Agent environment.

The system supports two top-level work modes:

1. **Engineering**, owned by the native Copilot Agent;
2. **Scientific research**, owned by the user-selected entry for the requested outcome; `Research Run` and `Research Auto` own authorized end-to-end delivery.

Native capabilities remain the default for engineering. Research roles are split where distinct task, tool and acceptance boundaries make model choice predictable; useful coordination and repeated checks are acceptable. Custom components still need concrete recurring responsibilities.

The user authorized a two-mode research orchestration architecture for their primary intertwined literature–method–implementation–experiment workload. It supersedes the earlier unapproved v2 candidate and preserves the existing investigation and ideation responsibilities; see §18 and `research-guides/orchestration.md`. Ordinary engineering remains native-first. Capability additions still require a concrete need.

The governing maintenance rule is:

```text
real task
  → observed failure or recurring capability gap
  → identify the responsible layer
  → make the smallest justified change
  → validate the affected route
```

---

# 1. Scope and Boundaries

## 1.1 What “User Layer” Means

The User Layer is the user's cross-project Copilot control plane. It includes reusable behavior, role definitions, workflows, and approved runtime integrations.

It spans more than one physical location:

| Surface | Purpose | In scope |
|---|---|---:|
| `~/.copilot/instructions/` | Cross-project behavioral policy | Yes |
| `~/.copilot/agents/` | Custom roles and delegation topology | Yes |
| `~/.copilot/skills/` | Reusable procedures | Yes |
| `~/.copilot/hooks/` | Optional enforcement | Deferred |
| VS Code User `mcp.json` | Runtime MCP server configuration and secret inputs | Yes, as an integration boundary |
| VS Code extension tool providers | Pylance, Jupyter, Container Tools, and similar native/extension capabilities | Yes, as runtime dependencies |
| Repository `.github/` | Repository facts, commands, architecture, and local policy | No |
| Runtime state, logs, chats, caches, local credentials | Product/runtime data | No |

On the current Windows installation, the MCP configuration is stored in the VS Code user profile rather than under `~/.copilot`.

For a separate checkout, per-host discovery paths, model bindings and review before sharing, see [team setup](docs/team-setup.md). This repository does not synchronize a project's research library or active sessions.

## 1.2 User Layer vs Repository Layer

The User Layer answers:

> How should my agents work across projects?

The Repository Layer answers:

> How does this specific repository work?

User-level policy may define:

- evidence-first debugging;
- verification before completion;
- research delegation;
- tool-selection principles;
- cross-project safety rules.

It must not assume a specific language, package manager, source-code layout, test command, framework, model architecture, or research project. Those facts must be learned from the active repository. Framework-managed domain knowledge is the explicit exception: projects adapt their background libraries to the standard structure in §19.

## 1.3 Architecture vs Capability Baseline

These are deliberately separate:

| Baseline | Contains | Change threshold |
|---|---|---|
| Architecture | top-level owners, worker roles, Skill responsibilities, delegation rules | demonstrated role or ownership failure |
| Capability | MCP servers, extension tools, tool exposure, routing guidance | recurring information or execution need |
| Enforcement | Hooks and hard policy gates | clear safety benefit that justifies operational complexity |

Adding an MCP server does not automatically justify a new agent. Changing an agent does not automatically require a new tool.

---

# 2. System Model

## 2.1 Five Control Layers

The environment is organized as five cooperating layers:

| Layer | Question answered | Primary mechanism |
|---|---|---|
| Behavioral policy | How should work be performed? | Instructions |
| Ownership and routing | Who should own or investigate the task? | Native modes and custom agents |
| Reusable method | What procedure should be followed? | Skills |
| Capability | What information or action is available? | Native tools, extension tools, MCP servers |
| Enforcement | What must be blocked or intercepted? | Hooks, if later justified |

The normal control flow is:

```mermaid
flowchart TD
    U["User request"] --> O["Top-level owner"]
    O --> R["Direct work or specialist routing"]
    R --> P["Skill or procedure"]
    P --> T["Allowed tool or MCP capability"]
    T --> V["Verification and synthesis"]
```

Tool availability is not routing policy. A role may be technically able to call a server while its instructions still prohibit an inappropriate operation.

## 2.2 Top-Level Ownership

| Work type | Owner | Rule |
|---|---|---|
| Ordinary software implementation and repository work | Native Agent | Direct-first; delegates selectively |
| Scientific synthesis and authorized intertwined research delivery | `Research Run` or `Research Auto` | Workstream ownership, bounded delegation, project-state integration and final acceptance |
| Open research directions, bounded scientific inquiry, or shared background | `Research Explore`, `Research Investigate`, or `Research Context`, respectively | Each owns only its user-requested deliverable (§6.1) |
| Repository exploration | Native Explore | Concrete code facts, symbols, call sites, state flow |
| Implementation/diff review | Native Code Review | Reviews code changes, not general reasoning |
| Independent reasoning challenge | Critic | Reviews plans, diagnoses, designs, and validation gaps |

All five research entries are user-started and never call one another. Only Run and Auto may invoke Evidence Lead, Implementation Lead, and Experiment Lead. Only Context may invoke Domain Evidence Lead; it can delegate only four read-only evidence actions within public background. Leads may invoke only their allowlisted leaves and never one another. An entry may dispatch directly to its allowed leaves. Implementation Lead owns technical acceptance within authorized research; Native Agent owns ordinary engineering.

---

# 3. Design Principles

## P1. Native First

Use native Copilot capabilities when they already solve the problem:

| Native capability | Primary use |
|---|---|
| Ask | discussion and understanding |
| Plan | planning |
| Agent | implementation and execution |
| Explore | repository exploration |
| Code Review | implementation/diff review |
| Subagent delegation | context isolation and specialized investigation |

Ordinary engineering uses these native capabilities. The approved research workers address task/model-selection gaps and do not replace native engineering globally.

## P2. Specialize by Cognitive Responsibility

Custom roles differ by objective, not by academic title:

- Literature Scout maximizes discovery coverage and bibliographic accuracy.
- Paper Reader reconstructs concrete-paper methods and evidence in an independent context; `paper-reading` supplies the reusable method.
- Evidence Auditor maximizes skepticism toward claim–evidence alignment.
- Experiment Designer maximizes discriminating experimental design.
- Reproducibility Engineer maximizes implementation feasibility and reproducibility.
- Critic maximizes detection of important reasoning weaknesses.

## P3. Skills and Agents Have Different Jobs

Use a Skill for a reusable method. Use a subagent when independent context, a distinct objective, substantial investigation, or context compression materially helps.

## P4. Context Isolation Is a Primary Benefit

Workers should absorb large exploratory traces and return compact, structured findings. The parent should receive evidence, conclusions, conflicts, and uncertainty—not an unfiltered activity log.

## P5. Research Uses Bounded Hierarchical Ownership

The user-selected entry owns its overall objective. Run and Auto may delegate project evidence, implementation, or experiment workstreams to their Leads; Context may delegate a scoped public-background workstream to Domain Evidence Lead. Investigate organizes and synthesizes a bounded user inquiry directly. Route each independently acceptable deliverable to one owner; an independent review is a separate deliverable. Defined tasks can go directly to the appropriate leaf; all follow the same evidence cycle. User-explicit limits still apply; no framework call ledger is added.

## P6. Delegation Is Aggressive but Bounded

Delegate substantive independent investigations early, according to evidence gaps and real dependencies. No framework-defined call count, branch balance, maximum depth or debit/replenishment scheme applies. Respect user-explicit limits, actual host capabilities and role allowlists. Auto retains topic-scoped default authority (§18); batch work stays within its scope. Leads do not invoke peers, themselves or an entry. Critic reviews substantive targets selectively. Instructions are not runtime enforcement.

## P7. Reflection Is Selective

Critic is high value when a concrete plan, diagnosis, design, or synthesis exists. It is not a ritual step for every simple task and not a first-wave discovery worker.

## P8. Independent Perspectives for Better Choices

In all five research entries, when the question or route is open or independent perspectives can change a real choice, organize an odd panel of at least three complementary read-only Agents from the first substantive dispatch. Send the user's wording, observations, locked constraints and original materials separately. Then share the original reports so the seats can challenge, revise and combine options. Give the best-supported current recommendation and what would change it. Use a strict majority of planned seats only for an unresolved preference between two eligible options after addressing material objections. Votes never decide facts, adoption or execution authority. Bounded source checks and fixed deliverables need no panel; unrelated authorized work can continue. See the [problem-solving protocol](research-guides/orchestration.md#面对问题时的多-agent-讨论).

## P9. Keep the System Explainable

Every added component must answer:

1. What recurring gap exists?
2. Why is a native capability insufficient?
3. Why is this the correct layer to change?
4. What unique responsibility is added?
5. What is the smallest validation that proves value?

## P10. Tool Access Is Deliberate

Prefer local repository evidence before external documentation. Prefer domain-specific authoritative sources over generic browsing. Do not invoke a tool merely because it is available.

## P11. Capability and Permission Are Separate

Exposing an entire MCP server reduces per-tool maintenance, but it does not grant semantic permission to perform every operation. Role instructions constrain when and how server capabilities may be used.

## P12. Failures Are Evidence, Not Answers

A failed query, rate limit, missing identifier, or unavailable API is not evidence that a paper, feature, or fact does not exist. Report the failure, try a suitable alternate route when justified, and preserve uncertainty.

---

# 4. Maintained Component Inventory

## 4.1 Instructions

| File | Role | Status |
|---|---|---:|
| `instructions/engineering.instructions.md` | Cross-project engineering behavior and tool routing | Active; frontmatter validated |
| `instructions/judgment-and-communication.instructions.md` | Evidence-based judgment and Chinese communication | Active |
| `instructions/academic-reasoning.instructions.md` | Task-scoped academic judgment, domain conventions, standard terminology and concrete uncertainty | Deployed; runtime discovery and answer quality require separate evidence |
| `instructions/math-formatting.instructions.md` | Cross-project mathematical formatting | Active |
| `instructions/experiment-comparison.instructions.md` | Task-scoped experiment provenance, input binding, integrity and attribution | Deployed; discovery and runtime behavior require separate evidence |
| `instructions/experiment-execution.instructions.md` | Task-scoped durable experiment execution, logs and GPU policy | Deployed; discovery and runtime behavior require separate evidence |

Experiment policies are user-level Instructions, not new agents or Skills. The engineering instructions explicitly require reading them for relevant tasks even without file attachments; the research collaboration protocol and Experiment Lead/Runner pass the applicable paths to workers. General execution/GPU policy is maintained in the execution instruction; the collaboration protocol adds framework-wide launch ownership and state integration. Repository protocols supply actual paths, inputs, report schemas and tests. Unrelated code review does not trigger experiments or GPU queries, and reading a policy grants no new authority. See [deployment and conflict checks](docs/research-orchestration-validation.md#2026-11-03-用户级实验指令部署与冲突核对).

Academic reasoning is a task-scoped Instruction with a descriptive trigger and no global `applyTo`. The judgment/communication instruction explicitly routes academic questions to [its single policy body](instructions/academic-reasoning.instructions.md); the research collaboration protocol passes that path to relevant workers. General communication stays in the existing instruction, concrete domain knowledge stays in domain/project sources, and orchestration retains delegation responsibilities. It adds no new role, Skill, mandatory review stage or blanket literature search.

## 4.2 Agents

```text
agents/
├── core/
│   └── critic.agent.md
└── research/
    ├── entry/
    │   ├── research-run.agent.md
    │   ├── research-auto.agent.md
    │   ├── research-investigate.agent.md
    │   ├── research-explore.agent.md
    │   └── research-context.agent.md
    ├── coordination/
    │   ├── domain-evidence-lead.agent.md
    │   ├── evidence-lead.agent.md
    │   ├── implementation-lead.agent.md
    │   └── experiment-lead.agent.md
    ├── specialists/
    │   ├── evidence-auditor.agent.md
    │   ├── experiment-designer.agent.md
    │   ├── literature-scout.agent.md
    │   ├── method-designer.agent.md
    │   ├── paper-reader.agent.md
    │   ├── reproducibility-engineer.agent.md
    │   └── research-questioner.agent.md
    └── workers/
        ├── code-locator.agent.md
        ├── experiment-runner.agent.md
        ├── figure-producer.agent.md
        ├── manuscript-drafter.agent.md
        ├── research-implementer.agent.md
        ├── result-analyst.agent.md
        ├── run-observer.agent.md
        ├── source-extractor.agent.md
        └── validation-runner.agent.md
```

The V6 inventory is 26 files: one shared Critic, five user-only entries, four delegated Leads, seven read-only specialists, and nine leaf workers with distinct permissions (not all can write). The four research discovery directories are `entry/`, `coordination/`, `specialists/`, and `workers/`. Delegation uses exact-name allowlists; directory layout and frontmatter are configuration, not proof of discovery, permission enforcement or a CLI registry.

[Method Lead](docs/discussions/archive/method-lead-v5.md), [Bounded Editor](docs/discussions/archive/bounded-editor-v5.md), and [Debate Moderator](docs/discussions/archive/debate-moderator-v5.md) are V5 archives outside the V6 Agent tree and call graph. Method Designer proposes candidates, not workstream decisions. Bounded technical edits go to Research Implementer; authorized short checks go to Validation Runner. The calling coordinator now runs cross-challenge under the shared protocol (§P8).

## 4.3 Skills

| Skill | Architectural role | Status |
|---|---|---:|
| `systematic-debugging` | Root-cause investigation for unexplained failures | Core; audited PASS WITH PATCH |
| `verification-before-completion` | Completion evidence gate | Core; accepted |
| `paper-reading` | Deep analysis of a concrete paper | Core; integration verified |
| `grill-me` | Intensive questioning and decision pressure-testing | Retained; user- and model-invocable for ambiguous plans, decisions, research ideas, and arguments |
| `discussion` | Maintain a current proposal through inline comments, revisions, decisions and history cleanup | Added; user- and model-invocable; file maintenance follows task authority |
| `research-entry` | Literature-grounded exploration of concrete research entry points | Added; user- and model-invocable |
| `research-question` | Form and check answerable scientific questions | Added; user- and model-invocable |
| `research-hypothesis` | Candidate explanations, predictions, alternatives, and refutation | Added; user- and model-invocable |
| `research-design` | Evidence routes for a discussable research concept | Added; user- and model-invocable |
| `to-tickets` | Turn settled plans into dependency-aware, verifiable work items | Added; user- and model-invocable |
| `code-review` | Read-only review on separate Standards and Spec axes | Added; complements Native Code Review |
| `writing-for-agents` | Write and maintain agent-consumed documents | Added; user- and model-invocable |
| `handoff` | Prepare a verified state packet for a user-invoked handoff | Retained; manual-only |
| `retro` | Evidence-based review of repeated workflow failures and waste | Added; user- and model-invocable |
| `prototype` | Answer a concrete UI, logic, or feasibility question with a small prototype | Added; user- and model-invocable |
| `wayfinder` | Map interdependent unresolved decisions across sessions | Added; user- and model-invocable |
| `paper-reviewer` | Structured paper review | Installed auxiliary capability |
| `scifig-scientific-figure` | Scientific-figure workflow | Installed auxiliary capability |
| `find-skills` | Skill discovery support | Installed auxiliary capability |

Auxiliary Skills are available but are not mandatory dependencies of the Engineering or Research topology.

## 4.4 Hooks

Hooks remain optional and non-blocking. The current architecture does not depend on Hook execution for correctness.

---

# 5. Engineering Layer

**Status:** Native-first for ordinary engineering; research delivery exception defined in §18.

The native Agent owns ordinary engineering tasks and implementation. Implementation Lead is a research workstream role, not a general Engineering Coordinator. It coordinates scoped Research Implementer tasks under Research's project objective and inherited authority.

## 5.1 Engineering Lifecycle

```mermaid
flowchart TD
    A["Understand and inspect"] --> B["Diagnose or plan"]
    B --> C["Implement"]
    C --> D["Verify"]
    D --> E["Review when useful"]
    E --> F["Report with evidence"]
```

This is not a mandatory full pipeline. Simple work may compress to inspect → edit → targeted verification.

## 5.2 Engineering Routing

| Situation | Route |
|---|---|
| Simple implementation | Native Agent |
| Settled plan needs dependency-aware, verifiable work items | `to-tickets` |
| Repository structure, symbols, call sites, or state flow | Explore |
| Unexplained bug, test, build, runtime, or regression failure | `systematic-debugging` |
| Substantive plan, diagnosis, or design needs independent challenge | Critic |
| Concrete paper understanding affects implementation | `paper-reading` |
| Scientific method must become implementation requirements | Reproducibility Engineer |
| Scientific claim materially affects an engineering decision | Evidence Auditor |
| Need a discriminating scientific validation plan | Experiment Designer |
| Scientific literature is genuinely necessary | Literature Scout |
| Completion is about to be claimed | `verification-before-completion` |
| Existing implementation or diff needs review | `code-review` method; Native Code Review is the available review capability when appropriate |
| User explicitly invokes the handoff Skill | `handoff` (manual-only) |
| Evidence shows repeated agent mistakes, substantial rework, or costly tool waste | `retro` |
| A concrete UI, logic, or technical-feasibility question benefits from a throwaway artifact | `prototype` |
| Interdependent unresolved decisions obscure a large effort's route across sessions | `wayfinder` |
| Agent-consumed guidance or customization files need writing or maintenance | `writing-for-agents` |
| Broad scientific synthesis is the primary task | User selects the matching research entry (§6.1) |

Do not route ordinary engineering work through a research entry.

## 5.3 Engineering Tool Routing

1. Inspect the active repository, dependency files, configuration, and existing implementation first.
2. Use Context7 when current or version-specific library, framework, SDK, or API documentation is required.
3. Prefer documentation matching the dependency version actually used by the repository.
4. Use Hugging Face when work depends on Hub models, datasets, Spaces, repository metadata, or model-specific integration details.
5. For Python projects, use Pylance when workspace-aware import analysis, symbol inspection, type diagnostics, refactoring, debugging, or profiling is relevant.
6. Use Jupyter tools only for actual notebook or kernel tasks.
7. Use Container Tools only when the repository already uses containers, Dev Containers, Dockerfiles, or containerized execution.
8. Do not use Semantic Scholar, arXiv, or Zotero for ordinary engineering tasks unless scientific evidence is materially required.
9. Tool availability never implies mandatory use.

---

# 6. Scientific Research Layer

**Status:** V6 deliverable-based routing and progressive loading; runtime acceptance is separate from configuration.

## 6.1 Research Topology

The user-selected entry owns decomposition, direct dispatch, synthesis and acceptance of its requested outcome. Run/Auto own cross-workstream decisions and authorized integration; each Lead accepts only its own workstream. Accepting a deliverable, adopting a scientific decision, and releasing an action are separate.

| Role | Primary question | Optimization target |
|---|---|---|
| Research Explore | What question or method is worth considering? | candidates, objections and a recommendation; no adoption, code changes or runs |
| Research Investigate | Is this bounded claim, material or manuscript supported? | sourced judgment or review; no project adoption, source/manuscript edits or runs |
| Research Context | What reusable, neutral background belongs in this domain library? | supported background and authorized library updates, not topic judgments |
| Research Run | What should be delivered within the confirmed scope? | accepted batch or requested status, reanalysis, figures or manuscript changes; no authority escalation from a status query |
| Research Auto | What should advance under the user's explicit topic-scoped autonomy request? | evidence-backed decisions and outputs until user stop or a real boundary; read-only requests remain read-only |
| Evidence Lead | Does a bounded evidence question need multiple sources and follow-up? | read-only workstream report with original objections, conflicts and gaps; no project adoption |
| Domain Evidence Lead | Does a scoped public-background question require evidence-driven follow-up? | read-only cross-source synthesis with versions, applicability, counterevidence and gaps; no library writes |
| Implementation Lead | Do dependent changes or linked repairs meet the fixed contract? | accepted code snapshot with matching validation evidence; does not co-edit source or run formal experiments |
| Experiment Lead | How should an already released batch run? | batch receipts, coverage, state and blockers; no protocol changes, scope expansion or research inference |

The seven specialists return read-only judgments, not assigned report files. Source Extractor, Code Locator, and Run Observer are read-only workers: they locate facts, code, and run evidence respectively. Validation Runner executes only approved short checks and can write designated logs; Research Implementer edits only assigned code and does not execute checks. Experiment Runner performs only the released action on the specified run and writes run-owned receipts. Result Analyst runs approved local analysis and writes only assigned analysis products; Figure Producer delivers assigned figure files and editable sources, with local rendering only when authorized; Manuscript Drafter returns text or writes an assigned draft, never the main manuscript. Only the authorized Run or Auto entry integrates the main manuscript for the request; submission and publication are not implicit.

Main entry models stay user-selected; child defaults, upgrades and evidence requirements come from the catalog. Agent allowlists define configured edges; a role contract does not confer authority or guarantee hard tool isolation.

## 6.2 Research Investigate

Research Investigate is a user-only entry for a bounded scientific question, evidence review or manuscript review. It directly delegates to allowlisted leaves and returns a sourced answer, review or requested proposal recommendation; it neither delegates to a Lead nor accepts delegated work from another entry. A multi-source evidence workstream inside Run/Auto goes to Evidence Lead instead. See the [investigation guide](research-guides/investigation.md) for task-specific guidance.

## 6.3 Literature Scout

Responsibilities:

- discover directly relevant, mechanistically relevant, and contextual work;
- search iteratively across terminology and method families;
- verify title, authors, year, venue/status, and stable identifiers where practical;
- distinguish bibliographic facts, paper claims, interpretation, relevance judgment, and uncertainty;
- return a compact literature map rather than raw result dumps.

Current capability set:

```text
web + search + read
scholarly retrieval via Semantic Scholar, arXiv, and read-only Zotero tools
```

Semantic policy:

- Zotero is read-only for Literature Scout. Do not create, update, delete, attach, annotate, tag, or reorganize items.
- For a known paper title, prefer Semantic Scholar title matching rather than author search.
- For a topic, use paper-search endpoints; use author search only when the input is actually an author.
- Use arXiv metadata and abstracts first; request full text or source only when the task requires it.
- Distinguish preprint year, publication year, and local Zotero metadata instead of silently choosing one.
- Cross-check important bibliographic facts across sources when they disagree.
- Avoid unnecessary parallel API bursts, especially while Semantic Scholar is keyless.
- For maps/background updates, apply [recent coverage](research-guides/literature-rules.md#近期文献覆盖): cutoff year minus two, January 1 through cutoff; topic searches plus relevant official venue records, with gaps reported. This does not require every local question to repeat a field survey.

Tool access and live source-routing/read-only guidance are present. Their presence is configuration evidence, not a claim that every provider route was exercised in this delivery.

## 6.4 Evidence Auditor

Focus:

- claim–evidence alignment;
- baseline fairness;
- ablations and controls;
- evaluation protocols;
- leakage, confounders, and statistical support;
- overclaiming and unsupported generalization.

Current capability set:

```text
read + search + web
allowlisted read-only Semantic Scholar, arXiv, and Zotero tools
```

Academic and Zotero sources are for evidence retrieval and verification. The worker should not modify the Zotero library.

## 6.5 Experiment Designer

Focus:

- hypotheses and competing explanations;
- baselines, controls, and ablations;
- metrics and stopping criteria;
- stress tests and failure analysis;
- experiments that can falsify a mechanism claim.

Current capability set:

```text
read + search + web
allowlisted Context7 documentation and Hugging Face Hub lookup
```

Context7 and Hugging Face are used only when technical documentation or model/dataset facts materially affect the design.

## 6.6 Reproducibility Engineer

Focus:

- repositories and dependencies;
- data and model requirements;
- compute, memory, and environment constraints;
- configuration and hidden implementation choices;
- concrete reproduction plans and risks.

Current capability set:

```text
read + search + web
allowlisted Context7 documentation and Hugging Face Hub lookup
```

This is read-only feasibility work: do not install dependencies, edit code, or execute checks. An authorized short check goes to Validation Runner under the responsible execution entry or Implementation Lead.

## 6.7 Critic

Critic is a shared, read-only reasoning worker. It challenges plans, designs, diagnoses, experiments, and syntheses. It does not replace Native Code Review and should not be used merely to inflate worker count.

## 6.8 Canonical Research Routes

Each of the five entries and four Leads owns its triggers, first dispatch and follow-up in its `.agent.md` routing section. See the [dispatch index](research-guides/task-contracts.md#入口怎么选). The routes below summarize examples, not an additional dispatch policy. Leaves do not delegate.

| Task shape | Preferred route |
|---|---|
| Broad literature question | Scout discovery → Reader for identified analysis gaps → cross-source synthesis and verification; audit only for concrete doubts |
| Neutral cross-topic background research and maintenance | Context hosts a scope panel for open inquiries, delegates follow-up workstreams to Domain Evidence Lead and keeps bounded checks on the short path. Integrates only the authorized domain library |
| One concrete paper or named comparison set | Paper Reader using `paper-reading`; targeted audit/feasibility only as needed |
| Open question or candidate method | Explore (or authorized Run/Auto work) applies §P8 at first dispatch to generate or compare options; use the [dispatch table](research-guides/task-contracts.md#入口怎么选) for seats and single-deliverable routes |
| Existing method evaluation | Evidence Auditor + Experiment Designer; Reproducibility Engineer if implementation feasibility matters |
| Method-to-code translation | Reproducibility Engineer for requirements; Implementation Lead → Research Implementer for authorized delivery |
| Intertwined literature–method–implementation–experiment goal | Run/Auto → allowed leaves for single deliverables, or relevant Lead → allowed leaves for dependent workstreams |
| Authorized experiment execution | Run/Auto → Experiment Runner for a single released action, or Experiment Lead for an already released dependent batch; fixed inputs, unique logs and receipts |
| Strong competing hypotheses | Complementary independent judgments, cross-challenge via the coordinator, then a decision within the entry's authority |
| Given-source bibliographic facts | Source Extractor for delegated extraction; direct minimal work when appropriate |
| Research code locations/call paths | Code Locator; interpretation/diagnosis returns to the relevant judgment role |
| Specified run status/raw metrics | Run Observer; lifecycle actions remain Experiment Runner tasks |
| Existing short CPU checks | Validation Runner with explicit commands/environment/output scope |
| Fixed-semantic technical edits | Research Implementer; Validation Runner independently checks the specified snapshot when required |
| Recompute results, produce a figure, or draft text | Run/Auto → Result Analyst, Figure Producer, or Manuscript Drafter, respectively; each has its own deliverable and scope |

## 6.9 Proposal Delivery and Topic Records — Current R2 Rules

For a complete research concept/proposal or substantive revision, actually read [proposal delivery](research-guides/proposal-delivery.md). It owns the scientific argument: rationale and gap → question → optional subquestions → hypotheses or exploration objectives → method → evidence interpretation, with feasibility, risks and a discriminating next step. Local inquiries, audits, implementation tasks and status reports retain their task scope; uncertain content stays uncertain.

| User entry | Required guide-read trigger |
|---|---|
| Research Explore | Delivering a complete concept or proposal; remains user-started |
| Research Investigate | Asked to assess a method or return a complete proposal recommendation; does not adopt it or write shared records |
| Research Run | Forming or substantively revising a proposal within its batch scope |
| Research Auto | Initially forming a proposal, substantively revising it, or responding to a user-requested proposal check; routine updates record deltas |

Before reading or writing project records, locate the actual topic using [project records](research-guides/project-records.md); distinguish its code repository/worktree, record directory and run artifacts. Reuse existing paths such as `research/topic-a/` or a custom notes directory. `research/` is only the fallback for a single-topic project without a convention, not a mandatory root. Create substantive records as needed; do not prebuild empty templates or batch-migrate projects.

The project-record guide owns file responsibilities and splitting: brief is the entry; proposal is the scientific argument; a simple method stays there, while an independently reviewable method may use `method.md` or `methods/<method-id>.md` as its single detailed body. Evidence, protocol, implementation mapping and orchestration state have distinct responsibilities and link to that body. [Orchestration](research-guides/orchestration.md) owns topic-aware task packets, revisions and integration: one active root integrates all shared records of the same topic; leads and leaves return scoped artifacts. Without an execution root, the existing topic-record maintainer integrates concept-stage records. Different topic folders do not remove shared-source write conflicts.

Research Explore develops candidates and Research Investigate can assess a bounded method question. Method Designer proposes candidates, not adopted methods. The authorized active root or record maintainer integrates adopted versions as applicable; Implementation Lead and Experiment Lead receive the adopted versions needed for their work, without authority to revise scientific constraints. The [R2 discussion result](docs/discussions/research-proposal-and-record-layout.md) records the original approval and deployment scope, not the V6 call graph.

---

# 7. Skill Layer

## 7.1 `systematic-debugging`

Use for unexplained failures, regressions, inconsistent behavior, failing tests, build/runtime errors, and uncertain root causes.

Core behavior:

```text
reproduce → gather evidence → form hypotheses → discriminate → fix root cause → verify
```

The User-Layer version is tool-neutral, platform-neutral, scoped, and cautious around destructive diagnostics.

## 7.2 `verification-before-completion`

Use before claiming engineering work is complete.

Evidence should be:

- fresh;
- relevant to the changed behavior;
- discriminating rather than ceremonial;
- inspectable;
- honestly scoped.

Current worker evidence may be reused when it remains fresh and directly supports the claim. Unverified scope must be reported explicitly.

## 7.3 `paper-reading`

Use as the reusable reading method for a concrete paper or small named comparison set. Paper Reader is the independent execution role; a focused direct reading conversation may also use this Skill. Load only references needed for the current mode, not all HTML/presentation assets. The earlier decision to use a Skill without a deep-reading worker has been superseded by Q-001.

## 7.4 `grill-me`

Keep as an intensive questioning workflow available through its slash entry and discoverable by the model when a plan, decision, research idea, or argument is genuinely ambiguous or needs pressure-testing. Its description excludes ordinary direct execution, simple fact lookup, and requests that only need an immediate recommendation. Discovery does not grant permission to edit files, execute a plan, or access external services.

## 7.5 Adapted Engineering and Workflow Skills

All seven adapted Skills provide a user slash entry. `handoff` is manual-only; the other six also allow model discovery. Discovery does not grant extra file-writing, execution, tracker, commit, or push authority; those actions follow the current task and mode. Descriptions are the discovery surface for model-invocable Skills; the entries below document responsibilities rather than mandate a full workflow.

| Skill | Method and boundary | Resources |
|---|---|---|
| `to-tickets` | Convert a settled plan into independently verifiable vertical slices with real, acyclic blockers; unresolved designs stay pending. Large mechanical changes may use expand–migrate–contract. | Per-ticket template; default output is chat, with one file per ticket only when saving is authorized |
| `code-review` | Read-only Standards/Spec review, including logic, regressions, exceptional paths, and data integrity. Covers relevant working changes; unclear baselines are clarified, not guessed. | Review criteria; Native Code Review is an available review capability, while Critic challenges reasoning |
| `writing-for-agents` | Author discoverable, progressively disclosed guidance with clear completion criteria and one source of truth. Use the current host's actual discovery rules. | Copilot skill-mechanics reference; does not take over unrelated engineering |
| `handoff` | Only when the user explicitly invokes the Skill, prepare current state, decision links, change status, matching validation evidence, blockers, and a next action. Delegation needs or context length do not trigger it. | Handoff template; manual-only, with no routine document at every task end |
| `retro` | Investigate evidence of repeated mistakes, substantial rework, or costly tool waste; prefer a few justified improvements at the responsible layer. | Default is advice, not automatic global-policy changes; a one-off failure is insufficient |
| `prototype` | Answer one concrete UI, logic, or technical-feasibility question with the smallest useful artifact and honestly scoped observations. | Three branch references; isolate production state and prototype-only UI, use tests/measurements when the question requires them |
| `wayfinder` | Maintain a destination, decided index, precise open questions and dependencies, unspecified questions, and exclusions when unresolved decisions obscure the route across sessions. | Map and decision templates; settled large implementation belongs in `to-tickets`, not a decision map |

Each adapted Matt Pocock package keeps its own `SOURCE.md` and MIT `LICENSE`; `grill-me` is a separate hiDaDeng-derived package and records its Apache-2.0 repository license and local adaptations in its own `SOURCE.md`. Source details and adaptation versions belong in those per-package records; shared update and rollback policy is indexed in `docs/skill-adaptations.md`. No project artifacts are pre-created by installing templates.

For the 2026-10-27 delivery, the user explicitly waived slash-menu, automatic-trigger, and positive/negative runtime behavior tests. These are recorded as skipped, not passed, and are not release blockers for this delivery. Static structure, references, source, license, and difference checks remain in scope; discovery metadata has already appeared in the current Copilot skill list.

## 7.6 Auxiliary Skills

`paper-reviewer`, `scifig-scientific-figure`, and `find-skills` extend the environment without changing the core architecture. Their presence does not require coordinators to invoke them automatically.

## 7.7 Document-Based Discussion

Use [discussion](skills/discussion/SKILL.md) when maintaining a discussion document through user comments and multiple revisions, or cleaning up resolved threads. The Skill owns the document lifecycle and includes a reusable template; `grill-me` owns pressure-testing, and existing research records remain authoritative for project facts. No new Agent, global instruction or mandatory interview is added. Skill discovery alone does not authorize file edits or implementation. Static installation checks and untested host behavior are recorded in [skill validation](docs/skill-validation.md).

---

# 8. Tool and MCP Capability Layer

## 8.1 Purpose

MCP servers provide capabilities; agents and instructions decide whether those capabilities are appropriate for a task.

The capability stack has four gates:

| Gate | Function |
|---|---|
| Server configuration | Can VS Code start and connect to the provider? |
| Global tool selection | Is the provider available to Copilot sessions? |
| Agent frontmatter | Can this custom role see the server tool set? |
| Behavioral routing | When and how may the role use it? |

A server being “Running” proves connectivity and tool discovery, not correct task routing.

## 8.2 Current Maintained Baseline

| Provider | Type | Primary role | Current status |
|---|---|---|---:|
| Context7 | Remote MCP | Current library/framework/SDK documentation | Running; real documentation query passed |
| Semantic Scholar | Local stdio MCP backed by remote API | Scholarly search, matching, metadata, citation graph | Running keyless; title match passed; rate limit observed; API key pending and non-blocking |
| arXiv | Local stdio MCP | arXiv search, metadata, abstracts, and bounded paper/source retrieval | Running; basic test passed |
| Zotero | Local stdio MCP + local Zotero API | Personal library search, metadata, notes, attachments, and controlled library actions | Running; local API and read-only calls passed |
| Hugging Face | Remote HTTP MCP | Hub models, datasets, Spaces, and repository metadata | Authenticated; tools discovered and available |
| Pylance | VS Code extension tool provider | Python workspace analysis, refactoring, debugging, profiling | Available and usable |
| Jupyter | VS Code extension tool provider | Notebook/kernel inspection and execution | Available and usable |
| Container Tools | VS Code extension tool provider | Container-aware repository work | Available; route only when repository context requires it |

No additional MCP server is justified at this stage. The next work is routing hardening, not inventory expansion.

## 8.3 Whole-Server Exposure

Where appropriate, whole-server references avoid brittle per-tool lists:

```yaml
'context7/*'
'semanticscholar/*'
'arxiv/*'
'zotero/*'
'huggingface/*'
```

VS Code validates these references against canonical lowercase server identifiers. The display/configuration key in `mcp.json` may retain camelCase, while custom-agent wildcard references use the canonical lowercase form.

Whole-server exposure is accepted only where compatible with role constraints. V6 read-only specialists use role-specific retrieval tools where a whole server would expose unrelated writes; for example, Literature Scout and Evidence Auditor list read-only Zotero tools rather than `zotero/*`. Read-only behavior and hard host enforcement are separate claims.

## 8.4 Provider Routing Rules

### Context7

- inspect local dependency/version evidence first;
- use when current or version-specific official documentation matters;
- query the actual library and version used by the repository where possible;
- do not use it for facts already clear from local code.

### Semantic Scholar

- known title → title/paper matching;
- topic query → paper search or bulk search;
- author identity query → author search;
- citation relationships → citation/reference tools only when relevant;
- avoid bursty duplicate calls while keyless;
- treat rate limits as provider failures, not negative research results.

### arXiv

- begin with search and metadata/abstract retrieval;
- fetch paper text or source only when deeper analysis requires it;
- keep preprint status distinct from peer-reviewed publication status;
- use bounded retrieval to protect context.

### Zotero

- use the personal library before re-discovering already collected papers;
- read metadata, notes, attachments, and full text only as needed;
- research discovery/audit workers are read-only;
- write operations require explicit user intent or a workflow whose role clearly owns that action;
- Zotero desktop and its local API must be running for local calls.

### Hugging Face

- use for Hub-specific model, dataset, Space, collection, or repository facts;
- do not use it as a generic web search engine;
- never place the bearer token directly in agent files or documentation;
- obtain authentication through the configured VS Code input.

### Pylance, Jupyter, and Container Tools

- Pylance: Python workspace semantics and diagnostics;
- Jupyter: genuine notebook/kernel work only;
- Container Tools: existing containerized workflows only.

## 8.5 Version and Secret Policy

- Rolling latest versions are acceptable for these MCP launchers by default.
- Pin a version only after an actual compatibility or reproducibility problem.
- Secrets belong in secure runtime inputs or environment-backed configuration.
- Never hard-code, print, or copy tokens into agent, Skill, instruction, or specification files.
- The pending Semantic Scholar API key is an optional rate-limit improvement, not a blocker for the current plan.

## 8.6 Failure and Fallback Policy

When an MCP call fails:

1. classify the failure: invalid routing, provider rate limit, authentication, local service unavailable, malformed query, or missing data;
2. correct a clear routing error once;
3. use an alternate authoritative provider when it materially improves confidence;
4. do not convert failure into a factual conclusion;
5. report unresolved uncertainty to the parent agent or user.

---

# 9. Security and Operational Safety

## 9.1 Least Semantic Privilege

Use the minimum capability appropriate to the role, even when a broader server tool set is exposed technically.

Examples:

- Literature Scout may read Zotero but not mutate it.
- Research Investigate delegates rather than collecting every server itself.
- Reproducibility Engineer assesses feasibility from read-only evidence; authorized short diagnostics are assigned separately to Validation Runner.
- Jupyter is not introduced into ordinary projects merely because it is available.

## 9.2 Destructive and External Actions

Do not perform destructive, irreversible, or externally visible actions without clear task authority. Do not enable broad auto-approval for sensitive MCP operations.

## 9.3 Runtime and Secret Isolation

Runtime logs, chat state, caches, local configuration state, credentials, and tokens are not behavioral specification assets. They must remain outside agent prompts and reusable documentation.

## 9.4 Browser Automation

Browser automation is not part of the maintained baseline. Zotero and dedicated scholarly providers cover the current research workflow more directly. Native web access may remain available for targeted external verification when dedicated sources are insufficient.

---

# 10. Verified Evidence and Known Gaps

## 10.1 Previously Verified (Version-Scoped)

These are earlier environment and workflow observations, not V6 revalidation. Consult the [evidence record](docs/research-orchestration-validation.md) for the corresponding configuration and limits.

- custom endpoint chat, Agent mode, tool calling, and subagent execution work;
- Explore and custom workers execute through the current endpoint;
- Critic works as a shared custom subagent;
- Native Code Review is enabled;
- the earlier investigation entry routed to multiple specialized workers;
- registered `paper-reading` routing works;
- Context7 completed a real current-documentation query;
- Semantic Scholar server started, exposed tools, and matched a paper by title;
- arXiv basic invocation passed;
- Zotero local API, server, recent-item lookup, and item metadata lookup passed;
- Hugging Face authenticated and exposed its tool set;
- Pylance and Jupyter tools are usable;
- the engineering instruction frontmatter is valid and the minimal engineering routing test passed;
- lowercase whole-server references are accepted by VS Code custom-agent validation.

## 10.2 Known Gaps

| Gap | Impact | Blocking? |
|---|---|---:|
| V6 target-host discovery, dispatch and role/action boundaries require fresh traces | Earlier evidence cannot establish V6 behavior | Required before claiming V6 host acceptance |
| Live provider routing is configured but not exhaustively exercised | Coverage remains task-specific | No |
| Semantic Scholar API key not yet issued | Lower rate limits | No |
| Detailed traces for user-confirmed pre-v4 behavior are not archived | User confirms existing behavior validated; historical records retain their narrower scope | Not a reason to repeat all prior tests; new paths need scoped evidence |
| Historical branch exceeded its then-applicable quota; an Implementer created an unlisted temporary file | Historical evidence preserved; artificial quotas removed in v5, real write scopes retained | Semantic restrictions are not hard enforcement |
| Actual upstream model/cost attribution is unavailable | User-confirmed behavior and explicit requests do not independently prove provider identity/billing | Report unavailable metadata as unknown |
| Hooks are not operational dependencies | No hard interception layer | No |

## 10.3 What Is Not Yet Claimed

This specification does not claim:

- exhaustive MCP benchmarking;
- stable unlimited Semantic Scholar access without a key;
- validation of every tool exposed by each server;
- complete cross-platform equivalence for local Zotero access;
- working safety Hooks;
- repository-specific workflow coverage.

---

# 11. Freeze and Change Policy

## 11.1 Maintained Architecture

The following define the V6 refactor target:

- Native Agent as ordinary engineering owner;
- five non-delegable user entries, including Run and Auto for authorized intertwined delivery and Investigate for standalone bounded inquiry;
- Evidence Lead, Implementation Lead, and Experiment Lead for delegated workstreams; only Run and Auto call them;
- Domain Evidence Lead for a scoped public-background workstream; only Context calls it;
- seven read-only scientific specialists and nine leaf workers with task-specific read, write and execution boundaries (§4.2 and §6.1);
- task-type defaults and exact Local bindings in one catalog, with optional role-aware preflight and explicit model selection;
- Critic as a shared independent reviewer;
- `paper-reading` as Paper Reader's on-demand method reference;
- no entry-to-entry calls, peer-Lead calls or delegation by leaves; exact allowlists and no artificial depth quotas;
- independent judgments and cross-challenge to find and improve options when a problem calls for a choice, distinct from adoption, execution release and post-delivery review.

## 11.2 Evolvable Capability Layer

The following may change with smaller evidence thresholds:

- MCP server versions;
- authentication inputs;
- role-specific tool exposure;
- provider routing text;
- targeted fallback rules;
- extension tool usage guidance.

Capability changes should preserve the maintained ownership model unless the user authorizes a responsibility change.

## 11.3 Change Classification

| Change | Classification | Required validation |
|---|---|---|
| Clarify provider routing | Operational patch | one representative tool-route test |
| Add/remove a role's server wildcard | Capability change | validator check + role-specific smoke test |
| Add a new MCP server | Capability expansion | recurring use case + minimal integration test |
| Add a new worker | Architecture change | demonstrated responsibility gap + overlap review |
| Add a Hook | Enforcement change | invocation proof + false-positive and recovery analysis |

---

# 12. Immediate Next Plan

Current work follows the authorized [V6 refactor](docs/discussions/agent-collaboration-v6-architecture.md): align the role files, call graph, guides, route catalog and scope checks; then concentrate static checks and controlled target-host traces on the changed paths. Check both allowed and forbidden calls, independent cross-challenge before adoption, revision-bound acceptance, and separate analysis, figure and manuscript permissions. Do not launch formal training for framework acceptance. R2 topic/proposal/default-authority rules continue within current mode boundaries. [R14 and its open items](docs/discussions/agent-framework-remediation.md) remain revision-scoped. N1–N5 below is the historical v1 plan, not a new test or approval queue.

## N1. Literature Scout Routing Patch — Next

Add the semantic rules already specified in §6.3 and §8.4 to `literature-scout.agent.md`:

1. Zotero read-only boundary;
2. Semantic Scholar title/topic/author endpoint selection;
3. arXiv metadata-first and bounded full-text use;
4. cross-source conflict handling;
5. rate-limit and failed-call semantics.

Validation: one minimal read-only task that starts from a recent Zotero item and verifies it through one appropriate scholarly provider, with no writes.

## N2. Remaining Research Worker Hardening

Apply concise role-specific rules:

- Evidence Auditor: scholarly sources and Zotero are read-only; failed retrieval is not negative evidence.
- Experiment Designer: use Context7/Hugging Face only when documentation or model/dataset facts affect experimental validity.
- Reproducibility Engineer: local repository evidence first; then Context7/Hugging Face for unresolved external facts.

Validation: inspect frontmatter and run only one targeted scenario per changed route if needed.

## N3. Engineering Capability Check

Run one small engineering task that requires local inspection plus exactly one justified external provider. Confirm that ordinary engineering does not invoke academic MCP servers.

## N4. Operational Baseline Review

After N1–N3:

- record observed failures and corrections;
- remove redundant wording;
- mark the MCP routing baseline operational;
- stop expanding the server inventory until another real recurring gap appears.

## N5. Optional Later Work

- add the Semantic Scholar API key when issued;
- reconsider Hooks only after a concrete safety need;
- evaluate cross-platform local-service behavior only when needed;
- create repository-specific layers separately from this specification.

---

# 13. Deferred or Excluded Components

| Component | Decision |
|---|---|
| General Engineering Coordinator | Not added; ordinary engineering remains native |
| Scoped Research Implementer | Added in v2 for delegated scientific implementation; not a replacement for all native engineering |
| Scientific Analyst agent | Historical name rejected; Q-001 now supplies Paper Reader with `paper-reading` method |
| Generic Researcher worker | Rejected; responsibility would be too broad |
| Dedicated Debate Moderator | Historical v2.1–V5 role; archived for V6. Coordinators organize cross-challenge under §P8 |
| Unbounded agent swarm or recursive coordinator chains | V6 uses an explicit acyclic graph without wildcard allowlists or artificial depth quotas |
| Browser automation MCP | Excluded from current baseline |
| Generic filesystem/memory/database MCP expansion | Excluded without a recurring need |
| Safety Hooks as a blocking dependency | Deferred |
| Semantic Scholar API key | Pending, optional |

---

# 14. Acceptance Criteria

The current User Layer architecture is accepted within the actual validation scope when:

1. ordinary engineering and intertwined research have explicit owners;
2. ordinary engineering remains direct-first;
3. research workers retain distinct cognitive responsibilities;
4. the five research entries are user-only; only Context may invoke Domain Evidence Lead, only Run/Auto may invoke the three project Leads, and Leads invoke only allowed leaves under inherited authority;
5. Skills represent reusable procedures rather than duplicate roles;
6. MCP servers are treated as capabilities rather than new owners;
7. agent frontmatter uses valid canonical server references;
8. whole-server exposure is paired with semantic role constraints;
9. Zotero discovery/audit routes remain read-only unless explicit authority says otherwise;
10. external documentation follows local repository inspection in engineering;
11. provider failures are reported as failures rather than negative evidence;
12. secrets are supplied through secure runtime inputs and never embedded in prompts;
13. completion claims cite validation actually performed;
14. architecture changes require a demonstrated role-level gap;
15. capability changes require a real use case and targeted validation;
16. the system remains small enough to explain and maintain;
17. controlled target-host traces establish the changed dispatch, independent challenge, authorization and acceptance behavior being claimed; static checks are not a substitute.

---

# 15. Decision Log

## Architecture Decisions

| ID | Decision | Status |
|---|---|---:|
| D001 | Prefer native Copilot capabilities before custom equivalents | Accepted |
| D002 | Separate cross-project User Layer policy from repository facts | Accepted |
| D003 | Specialize workers by cognitive responsibility | Accepted |
| D004 | Use an orchestrator–worker topology for research | Accepted |
| D005 | Reuse Critic across engineering and research | Accepted and verified |
| D006 | Prefer evidence-oriented workers plus Critic over position-based debate | Accepted |
| D007 | Treat current custom endpoint subagent execution as supported | Verified |
| D008 | Reuse `paper-reading`; do not add Scientific Analyst | Historical Skill-only execution superseded by Q-001 Paper Reader; method retained |
| D010 | Research delegation is aggressive but bounded | Accepted |
| D011 | Remove Multi-Agent Debate from maintained v1 | Historical v1 decision; bounded Moderator added in v2.1 |
| D012 | Group agent directories and register roots explicitly | Accepted and verified |
| D013 | Keep Research Coordinator tools focused on coordination | Accepted |
| D014 | Use phase-aware research orchestration | Accepted and smoke-tested |
| D015 | Invoke `paper-reading` through the registered Skill mechanism | Accepted and verified |
| D016 | Freeze Research role architecture at v1 | Superseded for intertwined research by D031 |
| D017 | Share specialist workers across top-level modes without coordinator nesting | Retained for top-level owners; bounded workstream nesting added by D031 |
| D018 | Engineering is direct-first, evidence-driven, and selectively delegated | Accepted |
| D019 | Retain adapted `systematic-debugging` | PASS WITH PATCH |
| D020 | Use `verification-before-completion` as completion evidence gate | Accepted |
| D021 | Keep Hooks optional and non-blocking | Deferred |
| D023 | Freeze overall role architecture at v1 | Superseded in research scope by D031 |
| D031 | Use a user-selected orchestration root → investigation/workstream leads → scoped experts/executors for intertwined scientific delivery | Updated 2026-10-30 to two roots and bounded Moderator; historical topology superseded by D034 |
| D032 | Keep one project-state integration writer, revision-aware task packets and explicit execution provenance | Accepted in collaboration protocol |
| D033 | Complete coherent framework changes before consolidated Agent-run validation; avoid recurring user smoke-test requests | User instruction 2026-10-29 |
| D034 | Use five user-only entries, three scoped Leads, and direct dispatch by deliverable | V6 refactor start authorized 2026-11-20; discussion trigger refined in D035 |
| D035 | Use complementary odd panels when facing an open problem or a choice that benefits from independent perspectives, including domain background work | R8 written locally 2026-11-21; target-host acceptance not established |

## Capability Decisions

| ID | Decision | Status |
|---|---|---:|
| D009 | Literature Scout began with native read/search/web and may expand after evidence | Superseded by D024 |
| D022 | Avoid speculative MCP expansion | Retained as a principle; operational baseline updated by D024 |
| D024 | Add Context7, Semantic Scholar, arXiv, Zotero, and Hugging Face after concrete engineering/research needs emerged | Accepted and implemented |
| D025 | Use whole-server wildcard exposure with role-level semantic constraints | Accepted |
| D026 | Use canonical lowercase MCP server references in custom-agent frontmatter | Accepted and verified |
| D027 | Separate architecture freeze from evolvable capability baseline | Accepted |
| D028 | Treat VS Code User `mcp.json` and extension providers as runtime integration surfaces of the User Layer | Accepted |
| D029 | Keep scholarly discovery/audit access to Zotero read-only by role policy | Accepted; live prompt hardening pending |
| D030 | Default to rolling latest MCP launchers; pin only after a compatibility or reproducibility need | Accepted |

---

# 16. Change Log

Entries below are historical snapshots. Legacy role names in those entries are intentionally preserved; consult the current-name/path migration table at the top for present-day names and locations.

## 2026-11-20 — V6 Refactor Authorized

- Recorded the V6 file inventory, separated user-started investigation from delegated evidence coordination, and linked the three retired V5 role definitions without treating them as active Agents.
- Distinguished read-only scientific judgments from assigned execution artifacts and authorized main-manuscript integration. This records the refactor and its scope, not host acceptance.

## 2026-11-15 — v5 Scoped Loading and Confirmed Remediation

- Added Paper Reader's independent reading route in v5 and synchronized specialist references; `paper-reading` remains its on-demand method.
- Implemented Q-002's cutoff-year-minus-two January 1 window and official venue coverage, and Q-004's short common core with task-triggered reading.
- Removed active Lead/Moderator/template call ledgers and blanket preflight requirements. The strict JSON resolver remains available for structured tasks.
- Enabled assigned independent report artifacts for five scientific specialists, retaining shared-body integration, source/run boundaries and required write-scope/release checks.
- Kept Q-003 pending. No paid behavior trials, provider/global-setting changes or research runs in this delivery; static evidence is recorded separately.

## 2026-11-11 — Approved v4 Task Routing and Execution Split

- Added five bounded workers; moved Implementer/Runner into workers without duplicate discovery names.
- Centralized task/tier/binding configuration, packet semantics and preflight; connected all dispatch entries and Leads, preserving root/leaf ownership and three-edge depth.
- Increased the shared round allowance to twelve and distinguished it from user total limits; no GPU, provider, reasoning or approval-policy change.
- Added the workers discovery directory; evidence, external-settings rollback and baseline tag are documented in the deployment plan and acceptance record.

## 2026-11-03 — Approved R2 Document Synchronization

- Synchronized current proposal-delivery triggers, topic-first record navigation, optional single-body method records and same-topic root integration; detailed rules belong to the linked guides.
- Replaced current Research Auto reapproval gates with topic-scoped default research-loop authority, including evidence-based method, candidate-hypothesis and necessary protocol changes. Other modes retain their boundaries.
- Preserved historical decisions, comments, architecture and validation evidence. This entry records changes to the two specification/planning documents, not completion of guide/Agent deployment, a new runtime check or a new experiment.

## 2026-11-03 — Research Agent Name and Path Migration

- Recorded the current Research Run, Research Auto, Research Investigate, and Research Explore names and their `entry/` paths.
- Updated the maintained agent tree and current VS Code registration description to three active Research directories, with `inactive/` excluded; preserved core/optional registration and exact-name allowlists.
- Historical snapshots and acceptance evidence retain old names and results. No role permissions, behavior, models, or call graph changed; static migration checks remain pending parent-level evidence.

## 2026-11-03 — User-Level Experiment Instructions

- Added task-scoped experiment comparison and execution instructions; generalized project-specific paths, metrics and receipt fields instead of copying them into personal policy.
- Added explicit engineering and research worker/protocol pointers; consolidated generic GPU/log/check-cadence rules while retaining framework launch ownership.
- Extended the existing validator to cover user-instruction frontmatter, experiment entry pointers and local links. Static checks do not establish automatic loading in a new session or real execution compliance.

## 2026-11-03 — User-stopped continuous autonomous research

- Changed `Autonomous Research Orchestrator` from finite-batch stopping to a user-stopped continuous research loop: a completed phase, returned branch, temporarily empty ready queue, or exhausted per-round fan-out does not end the loop.
- Kept research-integrity, user-authority, system/workspace safety, explicit user limits, and host-runtime boundaries. A continuing Agent session is not a cross-window daemon; long-running experiments retain independent process and recovery records.

## v2.1 — 2026-10-30

- Configured two user-started orchestration roots and a bounded Debate Moderator; preserved the investigation and ideation entry responsibilities.
- Disabled the unused Method Lead candidate without deleting it; migrated the validator to the approved role names, call graph and three-edge Moderator path.
- Ran static checks, independent review, real Lead-to-executor calls, failure rejection and a fixed-protocol CPU toy run. Recorded quota and temporary-write failures separately from successful run outputs; no blanket runtime pass.
- Added shared model-selection records; explicit Sol/Astra request acceptance does not establish automatic escalation, actual provider attribution or real billing.

## v2.0 — 2026-10-29

- Replaced the two-level investigation-only Research prompt with two-mode orchestration while preserving Research Investigation Coordinator and Research Ideation Partner responsibilities.
- Added Research Orchestrator, Autonomous Research Orchestrator and Debate Moderator; retained Implementation Lead, Experiment Lead, Research Implementer and Experiment Runner. The historical Method Lead candidate is retained but disabled.
- Added one collaboration protocol and project/run templates for authority, dependencies, versions, writing isolation, call allocation and experiment provenance.
- Aligned engineering/experiment-design ownership and removed research-explore's wildcard delegation to preserve its existing same-conversation role.
- The user setting already enables nested Local subagents; no settings, model providers, MCP servers or approval policy were changed. Validation evidence belongs in `docs/research-orchestration-validation.md`.

## 2026-10-28 — Handoff Invocation Policy

- Made `handoff` manual-only: retained the user slash entry and disabled model invocation.
- Restricted its description and body to explicit user invocation; delegation needs no longer trigger the Skill.

## v1.2 — 2026-10-27

Delivery supplement (local adaptation v2):

- Added five missing templates/criteria and their entrypoint pointers, plus per-package `SOURCE.md` records.
- Completed §7 responsibilities and retained only the necessary review-method distinction in global engineering routing.
- Added exact Git ignore exceptions for the two curated maintenance records; other runtime/docs files remain subject to the existing allowlist.
- Recorded the user's runtime-test waiver separately from static validation and product discovery evidence.

- Added seven adapted personal Skills for ticket breakdown, two-axis code review, agent-document authoring, explicit handoff, evidence-based retrospective, scoped prototyping, and decision wayfinding.
- Kept architecture ownership unchanged: Native Agent owns engineering; `code-review` supplies a review method and Native Code Review remains an available execution capability.
- Enabled both user invocation and model discovery for the seven Skills, with narrow descriptions and task-level authorization boundaries.
- Recorded the fixed upstream source, per-skill MIT licenses, adaptation notes, static checks, independent review, and pending new-session behavior validation.
- Updated engineering routing guidance without adding agents, MCP servers, Hooks, or a general-purpose engineering coordinator.

## v1.1 — 2026-09-05

- Reframed the document around a frozen architecture and an evidence-driven capability baseline.
- Expanded scope to include the VS Code User MCP configuration and extension tool providers as runtime integration boundaries.
- Replaced the outdated “academic MCP deferred” state with the actual operational baseline: Context7, Semantic Scholar, arXiv, Zotero, and Hugging Face.
- Added Pylance, Jupyter, and Container Tools routing.
- Documented whole-server wildcard exposure, canonical lowercase references, and semantic role constraints.
- Recorded Zotero read-only policy for Literature Scout and Evidence Auditor.
- Recorded keyless Semantic Scholar operation, observed rate limiting, and the pending non-blocking API key.
- Added provider-specific routing and failure semantics.
- Added the installed auxiliary Skills without making them core architectural dependencies.
- Removed obsolete contradictions from roadmap, open questions, acceptance criteria, and decision history.
- Replaced the completed construction roadmap with an immediate MCP routing-hardening plan.
- Added D024–D030 and marked superseded decisions explicitly.

## v1.0 — 2026-09-03

- Froze Engineering and Research role architecture.
- Established Native Agent and Research Coordinator ownership boundaries.
- Formalized direct-first engineering and bounded, role-aware, phase-aware research delegation.
- Accepted `systematic-debugging` and `verification-before-completion` as core Engineering Skills.
- Verified `paper-reading` and Critic integration.
- Allowed direct access to shared specialist workers without nesting top-level coordinators.
- Deferred Hooks and rejected maintained Multi-Agent Debate.

## v0.3 — 2026-09-02

- Completed and verified Research Layer v1.
- Added grouped agent roots and phase-aware research orchestration.
- Removed Debate from the maintained topology.

## v0.2 — 2026-09-02

- Replaced planned Scientific Analyst with `paper-reading`.
- Established initial Literature Scout tool policy and bounded delegation.
- Added grouped agent-directory design.

## v0.1 — 2026-09-02

- Established the initial User Layer architecture and research worker design.


---

# 17. Research Exploration Extension — 2026-10-28

This section records the historical extension. The role and file-location description below is the 2026-10-28 pre-migration snapshot; legacy names and paths remain historical. Current names and paths are listed in the migration table above and §4.2.

For current proposal-delivery triggers and topic-first record layout, use §6.9 and its linked guides; the fallback paths in this snapshot do not override an existing multi-topic layout. Research Explore remains user-started and its implementation/execution boundary is unchanged.

## Authority and ownership

The user explicitly selected and authorized a personal, cross-project research-exploration setup after a staged requirements interview. This is a scoped concept-formation entry: Research Explore (then named `research-explore`) is manually selected, not a replacement for the investigation coordinator or a general-purpose worker. Its stages remain in one conversation, but after user startup it may explicitly delegate approved scientific investigation workers; the separately authorized two-mode execution topology is described in §18. Do not allow other Agents to invoke this user-started entry.

## Installed components

- `agents/research/entry/research-explore.agent.md`: current file location and name; the original 2026-10-28 snapshot path was `agents/research/research-explore.agent.md`. Research Explore is user-invocable, model invocation disabled, user-started only, and limited to an explicit scientific-worker allowlist. Reads and applies stage methods in the same conversation.
- `skills/research-entry/SKILL.md`, `skills/research-question/SKILL.md`, `skills/research-hypothesis/SKILL.md`, `skills/research-design/SKILL.md`: independently user-invocable and available for relevant model selection. A standalone request only fills necessary upstream gaps.
- `research-guides/concepts.md`, `literature-rules.md`, `interaction-rules.md`, `project-records.md`, and `domains/cmtta.md`: explicit file dependencies; ordinary shared Markdown, not an automatically loaded knowledge system. The current Git allowlist also admits the routing catalog, JSON schemas and JSON templates in their designated locations, subject to sensitive-file exclusions.

## Agreed behavior and boundaries

Each new research request starts with targeted literature investigation, then a concise evidence report and normally two or three independent questions. Wait for the user's batch response before dependent progression. Follow-up turns in the same investigation reuse valid evidence and search for new gaps. Exploration may revisit stages; the four concepts are not a forced one-way pipeline.

The default deliverable is a discussable research concept: entry point, scientific question, hypotheses when appropriate, an initial evidence route, sources, and unresolved issues. Exploratory work may have no predefined hypothesis. Missing evidence or a rejected direction is a valid outcome. Research implementation and full project scheduling require a separate user request.

After each converged batch, update existing project research records in place; absent a project convention, use `research/brief.md` and `research/evidence.md` when substantive content exists. Preserve decision status separately from evidence status. Changes upstream mark dependent items for review. New sessions resume from the project record. Automatic skill relevance alone is not permission for unrelated writes; honor discussion-only and read-only requests.

CMTTA is the user's audio-video / multi-modal continual TTA domain. Its guide provides conditional protocol questions, not a universal protocol or a preclaimed research gap. Other research domains use their own evidence and project rules. Project-specific findings never become personal global facts automatically.

## Capability and validation boundary

The new role exposes reading, search, web, editing, and the already configured scholarly provider namespaces. Zotero and scholarly-provider access remain semantically read-only. No new MCP servers, model choices, approvals, VS Code settings, Hooks, or worker edits are part of this extension.

Deployment verifies the exact files, Copilot-specific frontmatter, references, and installed checksums. Independent content review can assess the instructions; neither that nor static checks alone proves VS Code/Copilot discovery or end-to-end research behavior. Product runtime status must be reported separately from deployment success.

---

# 18. Intertwined Research Collaboration — 2026-10-29

The user's main workload combines literature, method development, implementation and experiments. They explicitly requested completing the framework before consolidated validation, with Agent-run checks rather than recurring manual validation requests.

The original 2026-10-29 architecture assigned scientific investigation to the investigation coordinator and implementation/experiment work to two Leads, with Debate Moderator for qualifying disputes. That is historical. The V6 topology is in §6.1; the executable rules live in [the collaboration protocol](research-guides/orchestration.md).

In the 2026-10-30 validation snapshot, the active Local user settings had `chat.subagents.allowInvocationsFromSubagents: true` and one research agent discovery root; the bounded Moderator route then had three edges. The V6 configured paths are entry → leaf, Context → Domain Evidence Lead → evidence leaf, or Run/Auto → project Lead → allowed leaf. Runtime discovery and nesting require current traces; do not infer compatibility from filenames or editor validation.

Shared records are ordinary files located per topic under the [project-record rules](research-guides/project-records.md), with all shared bodies integrated by one active root for that topic. Code/worktrees, records and run artifacts may have different roots. No daemon, mailbox, same-worker resume, automatic scheduling/merging or monitoring after session exit is added. Re-dispatch uses actual records. v5 removes artificial quotas; file ownership and semantic restrictions remain instructions, not a sandbox.

Current Research Auto authority follows [orchestration](research-guides/orchestration.md#自主模式默认执行授权): when the user starts continued autonomous work on an explicit topic, the research loop is authorized by default, including investigation, method adoption, candidate-hypothesis revision, implementation, validation, training/evaluation, necessary controls/ablations, project-specific environment preparation and handling identity-verified processes of this task. Do not request approval per action, proposal or round, or block because an old record omitted action-level permission. Task packets record this default source, topic, inputs and concrete scope for workers to inherit; they are traceability records, not approval queues.

Auto decides evidence-based method, candidate-hypothesis and necessary protocol changes within the topic and records their revisions, reasons, affected evidence and validation. User-specified invariants, prohibitions, limits and stop requests take precedence; actual host permissions, credentials and resource availability still apply. Preserve research integrity, existing user changes/data, historical evidence and unrelated or healthy processes. Do not mix incomparable revisions as same-protocol evidence. Pause only the affected action for a real boundary; this default does not include unrelated topics, unsolicited external messages/publication or destructive task-external effects, and does not extend to Research Run, Research Explore, standalone investigation or a discussion/status request. Framework construction itself does not launch real training. Runs retain fixed inputs, unique logs and existing resource rules; new launches never interrupt existing jobs to obtain devices.

Concentrated validation covers the actual agent files, allowed-edge graph, leaf tool restrictions, reachable references, whitespace checks, independent review and an automated nested-call attempt where available. Static configuration, role execution, actual nested dispatch and full research efficacy are separate claims. See [validation evidence](docs/research-orchestration-validation.md) for what was actually run and what remains unverified; no blanket runtime pass follows from file checks.

---

# 19. Domain Context Extension — 2026-11-13

The user approved deployment of `Research Context` after the [domain-background discussion](docs/discussions/agent-collaboration-v5-01-context.md). This manual user entry serves a specified domain/project library across topics, without requiring a candidate topic, proposal or experiment. Its operational method lives in [domain-context](research-guides/domain-context.md), with discovery and ownership in [project records](research-guides/project-records.md) and evidence retrieval in [literature rules](research-guides/literature-rules.md).

Context owns neutral background synthesis and maintenance; Explore owns candidate directions, methods and experiment concepts. Context can directly call Literature Scout, Paper Reader, Source Extractor, Evidence Auditor and Critic, and can assign a scoped workstream to Domain Evidence Lead. The latter delegates only to the four evidence leaves, not Critic, and returns a read-only synthesis. The R7 assigned-report allowance and R14 Context → Investigate route describe earlier revisions, not current permissions or call edges. Context remains user-started and does not change provider settings or global approvals.

Actual background uses project `context/README.md` and `context/<domain>/README.md`, including single-domain projects, or the same domain structure in an explicitly specified independent library. Standard domain bodies are problem-settings, challenges, literature-map, benchmarks, topics, open-questions and papers, as defined in the domain guide. Authorized legacy-library maintenance adapts content and references to this structure, preserving sources and user material; no cross-project batch migration is implied. This personal configuration repository is not the default background library.

For open inquiries Context first convenes independent scope judgments, then settles dynamic workstreams. Defined tasks go directly to evidence leaves; each investigation needing follow-up goes to an independent Domain Evidence Lead instance. That Lead selects and verifies evidence within the brief and returns a synthesis to Context. Context transfers accepted prerequisites between tracks in fresh calls, verifies decisive sources and integrates cross-track findings. Each return preserves reasoning and direct evidence; corrections propagate through dependent comparisons. One authorized background-maintenance session writes public bodies; topic maintainers own topic decisions. Neither the call model nor shared files provide peer messages, mid-call updates, locks, automatic synchronization or a daemon. Source availability affects confidence in implementation-dependent evidence but is not a universal paper-truth test.

Earlier deployment evidence is recorded in [framework validation](docs/research-orchestration-validation.md). Static checks, host discovery and scientific task quality remain separate claims. The user approved the unified structure, evidence cycle, default subagent workflow, autonomous follow-up and error propagation fixes on 2026-11-15. This approval does not establish V6 behavior or close revision-specific discussion items.
