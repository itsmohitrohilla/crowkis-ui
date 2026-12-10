import { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/layout/site-shell";
import { Reveal } from "@/components/ui/motion";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Straight answers about Crowkis 0.5.2: the problems it solves, what it can and cannot do, Enterprise features, deployment, editions, and security.",
};

type QA = [string, string, [string, string]?];
type Group = { id: string; title: string; intro: string; items: QA[] };

const GROUPS: Group[] = [
  {
    id: "problem",
    title: "The problem Crowkis solves",
    intro: "Why this product exists, in plain language.",
    items: [
      [
        "What problem does Crowkis actually solve?",
        "LLM apps pay to recompute answers they already produced. The same question arrives phrased a hundred ways, and every phrasing becomes a fresh model bill. Crowkis recognizes when a new question means the same thing as an old one and serves the stored answer, when it's safe to.",
      ],
      [
        "How much money is actually wasted without it?",
        "In most production LLM workloads, a large share of queries are paraphrases or repeats of earlier ones, support bots, internal copilots, and doc assistants are the worst offenders. Every one of those is full-price compute for an answer you already own. To see the share in your own traffic, run crowkis replay on your billing export: it reports guaranteed savings from exact repeats separately from estimated savings on paraphrases.",
      ],
      [
        "Why can't I just use Redis for this?",
        "Redis matches exact bytes. 'How do refunds work?' and 'What's your refund window?' are different strings, so Redis treats them as different questions and you pay twice. Crowkis matches meaning and structure, not bytes, and any Redis client still connects to it.",
      ],
      [
        "Why can't I just use a vector database as a cache?",
        "Vector similarity alone over-serves. 'Cancel my subscription' and 'pause my subscription' embed close together, but serving one as the other is a customer-facing mistake. Crowkis adds structural template checks, intent classification, and confidence gates on top of vector search.",
      ],
      [
        "What is cache poisoning and why should I care?",
        "One bad entry, a hallucination, a prompt injection, a cross-tenant leak, gets served to every nearby query in a semantic cache. Poison radiates. Crowkis scores every write through a five-stage trust pipeline before it's ever stored.",
      ],
      [
        "Does Crowkis make my app faster too, or just cheaper?",
        "Both, because a hit skips the model call. Measured on a development laptop (Apple Silicon, 16 GB, 8 cores): a plain GET reaches 103,000 reads a second at 512 connections, and a cold CGET, the read matched by meaning, about 250 a second, limited by turning the question into an embedding. These have not been measured on server hardware, so treat them as a floor.",
      ],
      [
        "In one sentence, what is Crowkis?",
        "A self-hosted cache and memory layer for LLM apps, written in Rust, that any Redis client can talk to, and that only reuses an answer when it can justify that reuse.",
      ],
      [
        "Who is Crowkis for?",
        "Anyone paying an LLM bill on repetitive traffic: support and FAQ bots, internal copilots, RAG apps, agent fleets, and AI coding tools. Community edition is free, so 'for' includes solo developers.",
      ],
    ],
  },
  {
    id: "how",
    title: "How the cache decides",
    intro: "The checks, for the technically curious.",
    items: [
      [
        "What has to be true for a cache hit to be served?",
        "The stored answer must be close enough in meaning for the question's intent class, belong to the same tenant and the same model, not have expired, and score above the confidence bar. A question with a different number, or one that is mostly digits, only matches exactly. Any one check can veto, and then it is a miss.",
      ],
      [
        "What are intent classes?",
        "Every query is classified into one of 12 intents: recommendation, explanation, comparison, factual-lookup, procedural, creative, debugging, translation, summarisation, generation, analysis, and ambiguous. Each class has its own matching bar. Factual lookups and translations need a close match; creative requests are allowed a looser one.",
      ],
      [
        "What is structural template matching?",
        "Numbers, dates, and entities are lifted out of the query into slots, so Crowkis sees the shape of the question as well as its words. It catches paraphrases vectors miss and blocks false matches vectors invent: 'invoice #4412 status' never gets the answer stored for 'invoice #9981 status'.",
      ],
      [
        "How does confidence scoring work?",
        "Five signals, semantic similarity, freshness, source trust, validation, and the domain's accuracy rate, combine into a geometric mean. The default bar is 0.80, set with CROWKIS_CONFIDENCE_THRESHOLD. Below it, the query goes to the model, full stop.",
      ],
      [
        "What exactly does the anti-poisoning pipeline check?",
        "Five weighted stages: coherence between question and answer (0.30), content heuristics (0.10), the writer's trust ledger history (0.30), tenant isolation consistency (0.15), and agreement with semantic neighbours (0.15). In the default strict mode the composite must clear 0.75, or the write is refused with an error and nothing is stored.",
      ],
      [
        "What is reasoning reuse? (Enterprise)",
        "With CTHINK and CREUSE you store a chain-of-thought derivation once, and Crowkis replays it when the same question returns with different values. It saves on the expensive part, the reasoning. It does not fire on a rephrased question.",
      ],
      [
        "What are adaptive thresholds?",
        "The matching bar is set per intent class and then adjusted per question: one with many named entities, several clauses, or several parts gets a stricter bar, and a short, vague one a looser bar. Where mistakes hurt, the bar is higher; where reuse is safe, it is lower.",
      ],
      [
        "What happens on a cache miss?",
        "Exactly what happened before Crowkis existed: your app calls its provider. It then stores the response with CSET, and if the answer passes the write checks, the next paraphrase is a hit. Worst case, Crowkis behaves like a pass-through.",
      ],
    ],
  },
  {
    id: "features",
    title: "What Crowkis can do",
    intro: "The feature surface, with the Enterprise parts marked.",
    items: [
      [
        "Which protocols does it speak?",
        "The Redis wire protocol on port 6383 (redis-py, ioredis, and Lettuce connect unmodified), gRPC over plain h2c on port 6385, and a management HTTP API on port 6384. Same cache behind all three.",
      ],
      [
        "What's in the storage engine?",
        "A purpose-built Rust LSM tree: write-ahead log with CRC-checked records, 64 MB memtable, LZ4-compressed SSTables with bloom filters, three-level compaction, and an HNSW vector index that persists alongside. No RocksDB, no garbage collector in the read path.",
      ],
      [
        "Does it handle streaming responses?",
        "Yes. CROWKIS.STREAM sends a large cached answer in chunks, and the SDKs' stream helpers (stream_get_or_compute in Python, stream() in Node) serve a cached answer chunk by chunk, so a hit feels like live model output to your UI.",
      ],
      [
        "Does it handle images? (Enterprise)",
        "Yes, in Enterprise. Image queries combine image and text signals, served through CIMGGET and image queries on CSET and CGET. In Community these answer ERR ENTERPRISE.",
      ],
      [
        "What does the dashboard show?",
        "Requests and cache hits over time, hit mix, latency, security blocks and savings, per tenant and per model, with time filters from 24 hours to a year. It opens at http://localhost:6384, is read-only, and needs no key.",
        ["Dashboard and metrics", "/docs/dashboard"],
      ],
      [
        "Can I monitor it with my existing tools?",
        "Yes. Prometheus metrics are on /metrics on port 6384, so it shows up in Grafana or any tool that reads Prometheus. Logs are structured JSON.",
      ],
      [
        "What is model migration support? (Enterprise)",
        "When you upgrade models, Crowkis treats it as a workflow: canary the new model on a slice of traffic, watch the migration's progress, and keep the warm cache instead of starting cold.",
      ],
      [
        "What is fallback routing? (Enterprise)",
        "The optional LLM gateway (off by default) forwards OpenAI-style requests to your providers, with weighted load balancing and fallback to another provider when one returns errors. If your primary provider has an incident, traffic moves to a fallback instead of failing.",
      ],
      [
        "What SDKs exist?",
        "Python (sync and async) and Node/TypeScript, both at 0.5.2, with get_or_compute, explicit semantic commands, and streaming. The crowkis command-line tool adds status, top, tail, backup and restore, doctor, init, and replay.",
        ["Python SDK", "/docs/sdk-python"],
      ],
      [
        "What is get_or_compute?",
        "The one-liner pattern: give Crowkis the query and a function that calls your model. If a safe cached answer exists, your function never runs. If not, it runs once and the result is banked. Cache logic disappears from your codebase.",
      ],
      [
        "Does it work with LangChain?",
        "Yes. The Python SDK has a LangChain integration that also covers LangGraph, and the Node SDK has a LangChain.js cache. Set it once and every model call is cached by meaning.",
        ["LangChain and frameworks", "/docs/frameworks"],
      ],
    ],
  },
  {
    id: "limits",
    title: "What Crowkis deliberately does not do",
    intro: "Honest boundaries. A tool that claims everything does nothing.",
    items: [
      [
        "Does Crowkis replace my LLM provider?",
        "No. It sits in front of your provider and decides reuse-versus-recompute. Your app, or Enterprise's optional gateway, still calls the provider; Crowkis never writes the answers itself.",
      ],
      [
        "Is Crowkis a vector database for RAG?",
        "No. It uses a vector index internally for cache matching, but it isn't built to be your document retrieval store. Keep your RAG store; put Crowkis in front of the model calls.",
      ],
      [
        "Will it cache things that shouldn't be cached?",
        "It's engineered not to. An answer that holds personal details its question does not name is not stored, and CSET replies NOTSTORED with the reason. A question with a different number never gets another's answer, and the confidence gate refuses uncertain matches. Crowkis only stores what your app writes, so a flow that must never be cached simply never calls CSET.",
      ],
      [
        "Does it phone home or collect telemetry?",
        "No telemetry. The Community edition makes no calls out, and a licence is checked offline by its Ed25519 signature. Nothing leaves your network unless you configure a feature that calls out, such as the optional gateway or decision engine.",
      ],
      [
        "Can I read the source code?",
        "No, Crowkis is closed source. The image ships the compiled crowkis binary and its bundled models, with no source code inside.",
      ],
      [
        "Does it terminate TLS?",
        "No. Run it behind your proxy or service mesh like you would most data-plane infrastructure, and keep the ports off the public internet. gRPC on port 6385 is plain h2c, so put TLS in front of it before you expose it.",
      ],
    ],
  },
  {
    id: "enterprise",
    title: "Enterprise features",
    intro: "What Enterprise adds, line by line. Enterprise runs from a separate licensed image.",
    items: [
      [
        "What are per-tenant budgets and rate limits? (Enterprise)",
        "CBUDGET sets daily and monthly spending limits per tenant, with an alert level and a cut-off; the LLM gateway stops calling the provider past the cut-off. CKEYLIMIT sets requests and tokens per minute per tenant. A runaway agent loop hits its limit instead of your invoice.",
      ],
      [
        "What is Crowkis Replay?",
        "The proof tool, and it is in the free edition: crowkis replay reads your billing export and reports what your last billing period would have cost with Crowkis. It splits guaranteed savings (exact repeats) from estimated savings (paraphrases). Your own data, no projections from ours.",
      ],
      [
        "What is prompt management? (Enterprise)",
        "CPROMPT keeps versioned prompt templates with rollback, rendering, and sticky A/B tests, so prompt changes are tracked and comparable instead of scattered across codebases.",
      ],
      [
        "What is the tool-result cache? (Enterprise)",
        "CTOOLSET and CTOOLGET cache the results of an agent's tool calls, so the same call with the same arguments is answered from the cache. Multi-turn sessions (CSESSION) and agent memory are in the free edition.",
      ],
      [
        "What compliance exports come with Enterprise?",
        "Audit export, the recorder, and SOC 2, HIPAA, and GDPR reports. Crowkis is built to SOC 2, ISO 27001, HIPAA, and GDPR controls; no audit has certified it.",
        ["Security and privacy", "/docs/security"],
      ],
      [
        "What does the audit log cover?",
        "Every change made with the token and the server's own actions, recorded on a tamper-evident chain in every edition. Exporting it as evidence for your auditor is Enterprise.",
      ],
      [
        "What else is in Enterprise?",
        "Pinned answers, near-duplicate folding, source-linked purge, guardrails, online evals, document search, chargeback and FinOps views, longer metrics history, and the voice add-on, with no tenant or answer limits.",
        ["Editions and licence", "/docs/editions"],
      ],
    ],
  },
  {
    id: "deploy",
    title: "Deployment & operations",
    intro: "Running it for real.",
    items: [
      [
        "What's the fastest way to run Crowkis?",
        "docker run -d --name crowkis -p 127.0.0.1:6383:6383 -p 127.0.0.1:6384:6384 -e CROWKIS_PROTECTED_MODE=off -e CROWKIS_MANAGEMENT_BIND_HOST=0.0.0.0 -v crowkis-data:/data crowkis/crowkis:latest. The cache is on 6383, the dashboard on 6384, gRPC on 6385, and the health probes on 6386.",
        ["Docker", "/docs/docker"],
      ],
      [
        "Does it need a config file to start?",
        "No. The binary boots with defaults and no config file. On your own machine, the docker run above only turns off protected mode and opens the dashboard inside the container. When other machines connect, set CROWKIS_AUTH_TOKEN.",
      ],
      [
        "How do upgrades work?",
        "Pull the new tag and restart on the same data volume. From 0.5.1 to 0.5.2, Crowkis moves your cached answers to the new format in the background, at about 16 answers a second, and each one is a miss until it is moved. Back up the volume first.",
        ["Upgrading from 0.5.1", "/docs/upgrading"],
      ],
      [
        "What are the hardware requirements?",
        "No GPU: the bundled models run on the CPU. Give the container at least 1 GB of memory, because the two models inside the image use about half of that before any data. At 90% of its memory limit, Crowkis refuses new writes rather than run out of memory.",
      ],
      [
        "Is the Docker image hardened?",
        "Yes. The image runs as a non-root user (999), and the stock compose file adds a read-only filesystem, all Linux capabilities dropped, no-new-privileges, a pids limit, localhost-only published ports, health checks, and log rotation.",
      ],
      [
        "What's actually inside the image?",
        "The stripped crowkis binary, the bundled models (the crowsight embedder and the crowjudge answer judge), a small Debian slim base with the libraries they need, a non-root user, and a /data directory. No source code.",
      ],
      [
        "Does it survive restarts?",
        "Yes, durability is WAL-based with CRC-checked records, and the vector index persists with the store. Cached answers and agent memory survive restarts and crashes as long as you keep the data volume.",
      ],
      [
        "Can I run it in Kubernetes?",
        "Yes. It's a single container with health probes on port 6386: /livez for liveness and /readyz for readiness. A Deployment with a persistent volume works today; the Docker guide has an example.",
        ["Docker and Kubernetes", "/docs/docker"],
      ],
      [
        "How do I watch what it's doing?",
        "Three ways: the built-in read-only dashboard, Prometheus /metrics for your existing Grafana, and structured JSON logs.",
      ],
    ],
  },
  {
    id: "pricing",
    title: "Editions & licensing",
    intro: "A free Community edition, and Enterprise by conversation.",
    items: [
      [
        "What does Crowkis cost?",
        "Community is free, with no licence and no sign-up. Crowkis does not publish Enterprise prices: talk to us at crowkis.com/enterprise.",
      ],
      [
        "How is an Enterprise licence counted?",
        "By the number of machines you need. Tell us that when you talk to us about Enterprise.",
      ],
      [
        "Is Community a trial?",
        "No. It's the cache matched by meaning, agent memory, privacy redaction, and the dashboard, capped at 3 tenants and 50,000 cached answers. At the limit it refuses new writes with a message and deletes nothing. Solo developers and small teams can run it in production for free, indefinitely.",
        ["Editions and licence", "/docs/editions"],
      ],
      [
        "How is the licence enforced?",
        "The public Docker image is Community only, and no licence key can turn on an Enterprise feature in it. Enterprise runs from a separate licensed image. There, a signed licence is installed with crowkis license install, CROWKIS_LICENSE_KEY, or a file at /etc/crowkis/license.json, and its signature is checked offline. A fake or altered licence runs as Community with one log line and never stops the cache; an expired one keeps working for a 14-day grace period.",
        ["Editions and licence", "/docs/editions"],
      ],
      [
        "How do I buy or see a demo?",
        "Talk to us at crowkis.com/enterprise. You can run crowkis replay on your own billing export first, so you see your real savings before spending anything.",
      ],
    ],
  },
  {
    id: "security",
    title: "Security & privacy",
    intro: "The questions your security team will ask.",
    items: [
      [
        "How is multi-tenant data kept separate?",
        "Every entry is namespaced by tenant and lookups never cross the boundary. An answer stored for one model is never served to a request for a different model. Tenant isolation is also a scored stage in the write-trust pipeline, so cross-tenant anomalies block the write itself.",
      ],
      [
        "How does Crowkis handle PII?",
        "Personal details are redacted before an answer is stored, always. An answer that holds personal details its question does not name is not stored at all. Prompt previews are kept out of logs by default, and CPII ERASE removes a person's data on request.",
        ["Security and privacy", "/docs/security"],
      ],
      [
        "What auth protects each surface?",
        "One token, CROWKIS_AUTH_TOKEN, protects every write over HTTP, the cache port, every gRPC method, and the gateway. Without a token, Crowkis refuses clients from other machines. The dashboard is read-only and needs no key, and its port listens only on the machine itself by default. There are no admin keys, user accounts, roles, or single sign-on.",
        ["Security and privacy", "/docs/security"],
      ],
      [
        "Can a malicious user poison the cache through normal use?",
        "Every write, human, SDK, or agent, passes the same five-stage pipeline, and the source trust ledger means writers with a bad history face a higher bar. A blocked write is refused with an error, and Crowkis records which stage vetoed it.",
      ],
      [
        "Can it run air-gapped?",
        "Yes. The embedding model and the answer judge run inside the image, the dashboard is local, and licences are checked offline. Air-gapped deployments are a first-class case, not a degraded one.",
      ],
    ],
  },
];

export default function FaqPage() {
  const total = GROUPS.reduce((n, g) => n + g.items.length, 0);

  // FAQPage schema → eligible for FAQ rich results in Google.
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: GROUPS.flatMap((g) =>
      g.items.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    ),
  };

  return (
    <SiteShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
      <section className="border-b-2 border-ink bg-paper-deep paper-grid">
        <div className="section py-12 md:py-16">
          <Reveal>
            <p className="eyebrow">{total} straight answers</p>
            <h1 className="responsive-title mt-3">Frequently asked questions</h1>
            <p className="responsive-subtitle mt-4 max-w-2xl">
              Everything Crowkis solves, everything it can do, everything it deliberately
              won&apos;t, in language for both the person paying the LLM bill and the person
              deploying the binary.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {GROUPS.map((group) => (
                <a
                  key={group.id}
                  href={`#${group.id}`}
                  className="rounded-lg border border-ink-line bg-paper-card px-3 py-1.5 font-mono text-xs text-ink-soft transition hover:border-ink hover:text-ink"
                >
                  {group.title}
                </a>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section max-w-4xl py-10 md:py-14">
        {GROUPS.map((group) => (
          <div key={group.id} id={group.id} className="mb-14 scroll-mt-28">
            <Reveal>
              <div className="flex items-baseline gap-3 border-b-2 border-ink pb-3">
                <h2 className="font-display text-2xl font-bold">{group.title}</h2>
                <span className="font-mono text-xs text-ink-faint">{group.items.length} Q</span>
              </div>
              <p className="mt-3 text-sm text-ink-soft">{group.intro}</p>
            </Reveal>
            <div className="mt-5 space-y-3">
              {group.items.map(([q, a, more]) => (
                <details key={q} className="card-quiet group p-0 transition-colors hover:border-ink">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-display text-[15px] font-bold sm:text-base [&::-webkit-details-marker]:hidden">
                    {q}
                    <span className="shrink-0 font-mono text-crow transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="border-t border-ink-line px-5 py-4 text-sm leading-relaxed text-ink-soft">
                    {a}
                    {more ? (
                      <>
                        {" "}
                        <Link href={more[1]} className="font-semibold text-crow underline underline-offset-2">
                          Read: {more[0]}
                        </Link>
                      </>
                    ) : null}
                  </p>
                </details>
              ))}
            </div>
          </div>
        ))}
        <Reveal>
          <div className="card-block flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div>
              <p className="font-display text-lg font-bold">Question not here?</p>
              <p className="mt-1 text-sm text-ink-soft">
                Email us, questions asked twice become documentation.
              </p>
            </div>
            <a
              href="mailto:mohit.r@tarkova.com,subhraneel@tarkova.com?subject=Crowkis%20question"
              className="btn-primary shrink-0"
            >
              Ask us directly
            </a>
          </div>
        </Reveal>
      </section>
    </SiteShell>
  );
}
