import { Metadata } from "next";
import Link from "next/link";
import { CommandCard } from "@/components/ui/code-tabs";

const TITLE = "Crowkis docs: run it, use it, ship it";
const DESCRIPTION =
  "Start here: what Crowkis is, a five-minute quickstart, the Python and Node SDKs, and the reference for commands, configuration, security and editions.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/docs" },
  openGraph: { title: `${TITLE} | Crowkis docs`, description: DESCRIPTION, url: "/docs", type: "article" },
  keywords: [
    "Crowkis documentation",
    "semantic cache for LLM",
    "LLM cache quickstart",
    "Redis compatible semantic cache",
    "self-hosted LLM cache Docker",
    "cache LLM answers Python",
  ],
};

const PATHS = [
  {
    badge: "5 min",
    title: "Just run it",
    body: "Start one Docker container, store an answer, and see a reworded question find it.",
    href: "/docs/quickstart",
    cta: "Start the quickstart",
  },
  {
    badge: "build",
    title: "Put it in my app",
    body: "Ask Crowkis before you call your model, from Python, Node or any Redis client.",
    href: "/docs/sdk-python",
    cta: "Use the Python SDK",
  },
  {
    badge: "ship it",
    title: "Run it in production",
    body: "Set a token, keep the data volume, watch the health probes and the dashboard.",
    href: "/docs/docker",
    cta: "Read the Docker guide",
  },
];

const SECTIONS = [
  {
    group: "Getting started",
    blurb: "From nothing to your first cache hit.",
    items: [
      ["What is Crowkis", "The problem it solves and how matching by meaning works.", "/docs/what-is-crowkis"],
      ["Quickstart", "Run it, store an answer, get a hit.", "/docs/quickstart"],
      ["Docker", "Ports, volumes, the token and running it for real.", "/docs/docker"],
      ["Upgrading from 0.5.1", "What changed and how your cached answers move.", "/docs/upgrading"],
    ],
  },
  {
    group: "Using Crowkis",
    blurb: "Call it from your code and see what it does.",
    items: [
      ["Python SDK", "pip install crowkis, then cache any model call.", "/docs/sdk-python"],
      ["Node SDK", "npm install @crowkis/client, for Node and TypeScript.", "/docs/sdk-node"],
      ["LangChain and frameworks", "Put Crowkis in front of the frameworks you already use.", "/docs/frameworks"],
      ["Dashboard and metrics", "Hits, savings and blocks per tenant and model, plus Prometheus.", "/docs/dashboard"],
    ],
  },
  {
    group: "Reference",
    blurb: "Look things up.",
    items: [
      ["Commands", "Every cache, memory and key-value command, with replies.", "/docs/commands"],
      ["Configuration", "Every environment variable and its default.", "/docs/configuration"],
      ["Security and privacy", "The token, tenant separation, redaction and write checks.", "/docs/security"],
      ["Editions and licence", "What Free includes, its limits, and what Enterprise adds.", "/docs/editions"],
      ["Questions and answers", "Short answers to what people ask most.", "/docs/faq"],
    ],
  },
];

export default function DocsHome() {
  return (
    <div className="max-w-3xl">
      {/* hero */}
      <header className="border-b-2 border-ink pb-8">
        <p className="eyebrow">Documentation</p>
        <h1 className="responsive-title mt-3">Crowkis documentation</h1>
        <p className="responsive-subtitle mt-4">
          Crowkis is a cache for LLM apps and AI agents: when a new question means the same as one
          your model already answered, it returns the stored answer, so you do not pay the model
          twice. New here? Read{" "}
          <Link href="/docs/what-is-crowkis" className="font-semibold text-crow underline underline-offset-2">
            what Crowkis is
          </Link>
          , then pick a path below.
        </p>
        <div className="mt-6 max-w-xl">
          <CommandCard
            command="docker pull crowkis/crowkis:latest"
            note="then follow the quickstart to your first cache hit"
          />
        </div>
      </header>

      {/* pick a path */}
      <section className="mt-10">
        <h2 className="font-display text-lg font-bold">Pick a path</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {PATHS.map((p) => (
            <Link key={p.href} href={p.href} className="group block h-full">
              <article className="card-block flex h-full flex-col p-5 transition-transform group-hover:-translate-y-1">
                <span className="self-start rounded-md border-2 border-ink bg-crow px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-stone-50">
                  {p.badge}
                </span>
                <h3 className="mt-3 font-display text-[15px] font-bold leading-snug">{p.title}</h3>
                <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink-soft">{p.body}</p>
                <p className="mt-3 font-mono text-xs font-semibold text-crow">
                  {p.cta} <span className="transition-transform group-hover:translate-x-0.5">→</span>
                </p>
              </article>
            </Link>
          ))}
        </div>
      </section>

      {/* all sections */}
      <section className="mt-12 space-y-8">
        {SECTIONS.map((s) => (
          <div key={s.group}>
            <div className="flex items-baseline gap-3 border-b border-ink-line pb-2">
              <h2 className="font-display text-xl font-bold">{s.group}</h2>
              <span className="font-mono text-xs text-ink-faint">{s.blurb}</span>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {s.items.map(([title, desc, href]) => (
                <Link
                  key={href}
                  href={href}
                  className="group rounded-xl border border-ink-line bg-paper-card p-4 transition-colors hover:border-ink"
                >
                  <p className="font-display font-bold">
                    {title}{" "}
                    <span className="text-crow transition-transform group-hover:translate-x-0.5">→</span>
                  </p>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{desc}</p>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* help footer */}
      <section className="mt-12 rounded-xl border-2 border-ink bg-paper-deep p-6">
        <p className="font-display text-lg font-bold">Stuck, or something missing?</p>
        <p className="mt-1 text-sm text-ink-soft">
          The questions and answers page covers what people ask most, and the inbox is open for
          the rest.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/docs/faq" className="btn-secondary !py-2 text-sm">
            Questions and answers
          </Link>
          <a
            href="mailto:mohit.r@tarkova.com,subhraneel@tarkova.com?subject=Crowkis%20docs%20question"
            className="btn-ghost !py-2 text-sm"
          >
            Email us
          </a>
        </div>
      </section>
    </div>
  );
}
