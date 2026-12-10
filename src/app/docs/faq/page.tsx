import { Metadata } from "next";
import Link from "next/link";
import { DocTitle, DocH2, DocPager } from "@/components/layout/docs-shell";

const TITLE = "Crowkis questions and answers";
const DESCRIPTION =
  "Plain answers about Crowkis 0.5.2: how meaning-based caching works, Redis client support, ports, privacy, Free limits, upgrading and Enterprise.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/docs/faq" },
  openGraph: {
    title: `${TITLE} | Crowkis docs`,
    description: DESCRIPTION,
    url: "/docs/faq",
    type: "article",
  },
  keywords: [
    "semantic cache FAQ",
    "LLM cache questions",
    "Redis compatible semantic cache",
    "self-hosted LLM cache",
    "LLM cache data privacy",
    "Crowkis free limits",
    "Crowkis upgrade 0.5.1 to 0.5.2",
  ],
};

type QA = { q: string; a: string; more?: [string, string] };
type Group = { id: string; title: string; items: QA[] };

const GROUPS: Group[] = [
  {
    id: "basics",
    title: "The basics",
    items: [
      {
        q: "What is Crowkis?",
        a: "Crowkis is a cache and memory layer for apps that use large language models (LLMs) and for AI agents. It sits between your app and your model provider. When a new question means the same as one it already answered, it returns the stored answer and the model is not called, so you do not pay twice for the same answer.",
        more: ["What is Crowkis?", "/docs/what-is-crowkis"],
      },
      {
        q: "What is a cache?",
        a: "A cache keeps the answer to a question you were already asked, so you do not have to work it out again. Crowkis keeps the answers your model gave and hands one back when the same question, or one with the same meaning, comes again.",
      },
      {
        q: "How is Crowkis different from a normal cache?",
        a: "A normal cache finds an answer only when the key is exactly the same, letter for letter. People ask the same thing in different words, so a normal cache misses. Crowkis compares meaning: \"What is the capital of France?\" and \"Which city is the capital of France?\" find the same stored answer. It also checks every answer before storing it and holds back near-misses.",
      },
      {
        q: "Do I need to understand embeddings or vectors to use it?",
        a: "No. Crowkis turns each question into an embedding (a list of numbers that captures its meaning) with a model bundled inside the image. You only send text, with CSET and CGET or through an SDK.",
      },
      {
        q: "Does Crowkis call my model for me?",
        a: "Not in the usual setup. Your app asks Crowkis first. On a miss, your app calls its model as it does today and stores the answer in Crowkis. The SDKs wrap this in one call. Enterprise also has an optional gateway that forwards OpenAI-style requests to your providers; it is off by default.",
      },
      {
        q: "Is Crowkis a vector database?",
        a: "No. It uses a vector index inside to match questions, but it is a cache and memory layer for model answers, not a store for your documents. Keep your database, and put Crowkis in front of your model calls.",
      },
      {
        q: "Does it run on Windows, macOS and Linux?",
        a: "Yes. The Docker image runs on Linux, Windows and macOS, on Intel/AMD (linux/amd64) and ARM (linux/arm64, Apple Silicon included). The tags are 0.5.2, 0.5 and latest.",
        more: ["Docker", "/docs/docker"],
      },
    ],
  },
  {
    id: "developers",
    title: "For developers",
    items: [
      {
        q: "Does it work with my Redis client?",
        a: "Yes. Crowkis speaks the Redis wire protocol, so redis-py, ioredis, redis-cli and other Redis clients connect to port 6383 unchanged. GET and SET keep working, and plain key-value values are stored byte for byte. CSET and CGET add the cache matched by meaning.",
        more: ["Commands", "/docs/commands"],
      },
      {
        q: "Which models and providers does it work with?",
        a: "Any. Your app still makes the model call, so OpenAI, Anthropic, a local model or anything else works. You pass the model name (MODEL on CSET and CGET, or model= in the SDK) so that answers from different models are kept apart.",
      },
      {
        q: "Which SDKs are there?",
        a: "Python (pip install crowkis) and Node and TypeScript (npm install @crowkis/client), both at 0.5.2. Any other language can use its Redis client on port 6383, or gRPC on port 6385.",
        more: ["Python SDK", "/docs/sdk-python"],
      },
      {
        q: "Does it work with LangChain?",
        a: "Yes. The Python SDK has a LangChain integration, and the Node SDK has a LangChain.js section in its guide.",
        more: ["LangChain and frameworks", "/docs/frameworks"],
      },
      {
        q: "Which ports does Crowkis use?",
        a: "6383 for the cache (any Redis client or the SDKs), 6384 for the dashboard and management HTTP, 6385 for gRPC (plain h2c, so put TLS in front of it before you expose it), and 6386 for the health probes /livez and /readyz. Older pages that say 6379, 6380 and 6381 are out of date.",
      },
      {
        q: "Can it give my agents memory?",
        a: "Yes, in the Free edition. CMEMSET stores a fact for an agent, optionally for one user. CMEMGET recalls the most relevant facts by meaning, blended with how recent they are. Agent memory survives restarts.",
      },
      {
        q: "How fast is it?",
        a: "Measured on a development laptop (Apple Silicon, 16 GB, 8 cores): a plain GET reaches 103,000 reads a second at 512 connections, and a cold CGET, the read matched by meaning, about 250 a second. CGET is limited by turning the question into an embedding, not by the search. These have not been measured on server hardware, so treat them as a floor.",
      },
      {
        q: "Does it need a GPU?",
        a: "No. The public image runs its bundled models on the CPU. Give the container at least 1 GB of memory: the bundled models take about half of that before any data.",
      },
    ],
  },
  {
    id: "data",
    title: "Data, safety and privacy",
    items: [
      {
        q: "Is my data sent anywhere?",
        a: "No. Crowkis is self-hosted, and the embedding model and the answer judge run inside the image, so matching works offline. Your data stays on your machines unless you configure a feature that calls out, such as pointing the optional decision engine at a model you choose.",
      },
      {
        q: "Where is my data stored?",
        a: "In Crowkis's own storage engine, written in Rust, in the /data folder inside the container. The docker run command in the quickstart mounts a named volume there, so the data lives on your machine.",
      },
      {
        q: "Does my cache survive a restart?",
        a: "Yes. Crowkis writes every change to a write-ahead log (a file that records each change before it is applied), so cached answers and agent memory survive restarts and crashes as long as you keep the data volume.",
      },
      {
        q: "What happens if Crowkis serves a wrong answer?",
        a: "Crowkis tries hard not to: a question with a different number, a question with no real content, or one that is mostly digits only matches exactly. If a wrong answer still gets through, remove it with CINVALIDATE and a plain-English instruction such as \"answers about the capital of France\": it lists what it would remove, and adding COMMIT removes it. CFLAG records a known-bad answer, and CCHECKBAD lets your app check for one.",
        more: ["Commands", "/docs/commands"],
      },
      {
        q: "Can someone poison the cache with a bad answer?",
        a: "Every answer passes a five-stage write check before it is stored. An answer that does not fit its question is refused with an error, and nothing is stored.",
      },
      {
        q: "Can one customer see another customer's answers?",
        a: "No. Every answer is stored under a tenant: one customer or app whose answers are kept apart from everyone else's. An answer stored for one tenant is never served to another, and an answer stored for one model is never served to a request for a different model.",
      },
      {
        q: "How does Crowkis handle personal data?",
        a: "Personal details are redacted before an answer is stored. An answer that holds personal details its question does not name is not stored at all, and CSET replies NOTSTORED with the reason. Prompt previews are kept out of logs by default, and CPII ERASE removes a person's data on request.",
        more: ["Security and privacy", "/docs/security"],
      },
      {
        q: "Is Crowkis certified for SOC 2 or HIPAA?",
        a: "No audit has certified it. Crowkis is built to SOC 2, ISO 27001, HIPAA and GDPR controls: privileged actions are recorded on a tamper-evident audit chain, tenants are kept apart, personal data is redacted, and data can be erased.",
      },
      {
        q: "How do I protect Crowkis when other machines connect?",
        a: "Set CROWKIS_AUTH_TOKEN to a long random secret (openssl rand -hex 32) and send it from your clients. Without a token, Crowkis refuses clients from other machines. The dashboard is read-only and needs no key, so keep the dashboard port on a private network.",
        more: ["Security and privacy", "/docs/security"],
      },
    ],
  },
  {
    id: "editions",
    title: "Editions, upgrades and Enterprise",
    items: [
      {
        q: "What are the Free limits?",
        a: "The free Community edition holds up to 3 tenants and 50,000 cached answers. At the limit Crowkis refuses new writes with a message that says so, and deletes nothing. Enterprise commands answer ERR ENTERPRISE and change nothing.",
        more: ["Editions and licence", "/docs/editions"],
      },
      {
        q: "What is in Free and what needs Enterprise?",
        a: "Free has the cache matched by meaning, agent memory, privacy redaction and the dashboard. Enterprise adds pinned answers, the tool-result cache, reasoning reuse, source-linked purge, guardrails, prompt versioning and A/B tests, online evals, document search, per-key budgets and rate limits, and the voice add-on, with no tenant or answer limits.",
      },
      {
        q: "How do I get Enterprise?",
        a: "Talk to us at crowkis.com. Enterprise runs from a separate licensed image. The public Docker image is the Free edition only, and a licence key does not turn on any Enterprise feature in it.",
      },
      {
        q: "How do I upgrade from 0.5.1?",
        a: "Keep your data volume and start 0.5.2 on it. Crowkis moves your cached answers to the new format in the background, at about 16 answers a second, and each one is a miss until it is moved. The move continues after a restart. Remove CROWKIS_ADMIN_KEY and the old user and single sign-on settings, and set CROWKIS_AUTH_TOKEN where your clients used a key.",
        more: ["Upgrading from 0.5.1", "/docs/upgrading"],
      },
      {
        q: "What does the dashboard show?",
        a: "Requests, hits, latency, security blocks and savings, per tenant and per model, for up to a year. It opens at http://localhost:6384, is read-only and needs no key. Prometheus metrics are at /metrics.",
        more: ["Dashboard and metrics", "/docs/dashboard"],
      },
    ],
  },
];

const link = "font-semibold text-crow underline underline-offset-2";

export default function DocsFaqPage() {
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: GROUPS.flatMap((g) =>
      g.items.map(({ q, a }) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    ),
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <DocTitle
        eyebrow="Reference"
        title="Questions and answers"
        lead="Short, plain answers to what people ask about Crowkis 0.5.2, whether you are new to caching, writing the code, or deciding whether to run it."
      />

      <nav aria-label="Question groups" className="mt-6 flex flex-wrap gap-2">
        {GROUPS.map((g) => (
          <a
            key={g.id}
            href={`#${g.id}`}
            className="rounded-lg border border-ink-line bg-paper-card px-3 py-1.5 font-mono text-xs text-ink-soft transition hover:border-ink hover:text-ink"
          >
            {g.title}
          </a>
        ))}
      </nav>

      {GROUPS.map((g) => (
        <section key={g.id}>
          <DocH2 id={g.id}>{g.title}</DocH2>
          <div className="mt-5 space-y-3">
            {g.items.map(({ q, a, more }) => (
              <details key={q} className="card-quiet group p-0 transition-colors hover:border-ink">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-display text-[15px] font-bold sm:text-base [&::-webkit-details-marker]:hidden">
                  <h3>{q}</h3>
                  <span aria-hidden="true" className="shrink-0 font-mono text-crow transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <div className="border-t border-ink-line px-5 py-4 text-sm leading-relaxed text-ink-soft">
                  <p>{a}</p>
                  {more ? (
                    <p className="mt-2">
                      <Link href={more[1]} className={link}>
                        Read: {more[0]}
                      </Link>
                    </p>
                  ) : null}
                </div>
              </details>
            ))}
          </div>
        </section>
      ))}

      <DocPager prev={["Editions and licence", "/docs/editions"]} />
    </article>
  );
}
