import { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/layout/site-shell";
import { TiltCard } from "@/components/ui/tilt-card";
import { HeroArt } from "@/components/marketing/hero-art";
import { DemoLink } from "@/components/marketing/demo-link";

export const metadata: Metadata = {
  title: "Enterprise",
  description:
    "Crowkis Community is free to run. Enterprise adds unlimited tenants and answers, the LLM gateway, per-key budgets and compliance reports. No checkout, a conversation.",
  alternates: { canonical: "/enterprise" },
};

const VALUE = [
  {
    n: "01",
    title: "It saves money first",
    body: "Repeated questions stop being billed, and Enterprise adds to it: the LLM gateway sends simple questions to the cheapest capable model you configured, and per-key budgets stop runaway spend before the invoice does.",
  },
  {
    n: "02",
    title: "Then it frees your time",
    body: "Canary and migration workflows make a model upgrade a planned step. Per-key budgets stop being a monthly firefight. Chargeback and FinOps reports show which tenant spent what. It becomes the part of the stack you stop thinking about, which is the whole point of infrastructure.",
  },
  {
    n: "03",
    title: "Then it de-risks you",
    body: "A tamper-evident audit trail, audit and recorder exports, and SOC 2 / HIPAA / GDPR reports give security and legal the evidence they ask for before AI ships. Crowkis is built to SOC 2, ISO 27001, HIPAA and GDPR controls; it is not certified.",
  },
];

const FEATURES: [string, string][] = [
  ["Unlimited scale", "No tenant or cached-answer limit. Growth is a licence, not a re-architecture."],
  ["Per-key budgets + rate limits", "CBUDGET sets daily and monthly dollar limits with a circuit breaker; CKEYLIMIT sets rate limits per tenant."],
  ["LLM gateway", "An OpenAI-compatible endpoint with the cache in front: routes across your providers, picks the cheapest capable model for simple questions, and falls back when a provider fails."],
  ["Model migration and canaries", "Canary and migration workflows for model upgrades, with their state on the dashboard."],
  ["Reasoning reuse", "CTHINK and CREUSE store a worked derivation once and reuse it when the same question returns with different values."],
  ["Compliance exports", "sha256-chained audit log, JSONL audit export, recorder export, and SOC 2 / HIPAA / GDPR reports that check the chain."],
  ["Guardrails, evals, prompt versioning", "CGUARD and COUTCHECK, online evals with CEVAL, and prompt versions with A/B tests in CPROMPT."],
  ["Pins, tool results, documents, images", "Pinned answers (CPIN), tool-result cache (CTOOLSET, CTOOLGET), document search (CDOC) and image queries."],
  ["Source-linked purge", "CSOURCE LINK ties answers to a source; CSOURCE PURGE removes every answer linked to it when the source changes."],
  ["Chargeback, FinOps, insights", "Spend per tenant across the node, and longer metrics history: 3, 6 and 12 months."],
];

const COMPARISON: { group: string; rows: [string, string, string][] }[] = [
  {
    group: "Engine & intelligence",
    rows: [
      ["Meaning-based cache (CSET, CGET, CSIM), freshness and TTL", "✓", "✓"],
      ["Agent memory and sessions (CMEM*, CSESSION*)", "✓", "✓"],
      ["Reasoning reuse (CTHINK, CREUSE), near-duplicate folding (CDEDUP)", ", ", "✓"],
      ["Image queries, document search (CDOC), pinned answers, tool-result cache", ", ", "✓"],
    ],
  },
  {
    group: "Scale & tenancy",
    rows: [
      ["Tenants", "3", "unlimited"],
      ["Cached answers", "50,000", "unlimited"],
      ["Per-key budgets (CBUDGET) · rate limits (CKEYLIMIT)", ", ", "✓"],
    ],
  },
  {
    group: "Cost & routing",
    rows: [
      ["Read-only dashboard with saved cost, Prometheus metrics", "✓", "✓"],
      ["crowkis replay on your own request logs", "✓", "✓"],
      ["LLM gateway · model migration and canaries", ", ", "✓"],
      ["Chargeback, FinOps and insights", ", ", "✓"],
    ],
  },
  {
    group: "Security & compliance",
    rows: [
      ["Anti-poisoning, tenant isolation, PII redaction and erasure", "✓", "✓"],
      ["Guardrails (CGUARD, COUTCHECK)", ", ", "✓"],
      ["Audit and recorder export · SOC 2 / HIPAA / GDPR reports", ", ", "✓"],
    ],
  },
];

const STEPS = [
  ["Run it free", "Pull the image and put Community edition in production. Full cache engine, no licence, no sign-up. Most teams live here for a long time."],
  ["Hit a ceiling", "More than 3 tenants or 50,000 cached answers, an audit on the horizon, per-key budgets, a gateway across providers: the signals that you've outgrown free."],
  ["Book a call", "We run crowkis replay on a sample of your real traffic, show you the hit rate and savings, and set you up with a signed licence for the Enterprise image. No meter, no checkout, a conversation."],
];

export default function EnterprisePage() {
  return (
    <SiteShell>
      {/* hero */}
      <section className="border-b-2 border-ink bg-paper-deep paper-grid">
        <div className="section grid items-center gap-10 py-14 md:grid-cols-[1.4fr_1fr] md:py-20">
          <div>
            <p className="eyebrow">Enterprise</p>
            <h1 className="responsive-title mt-4">
              Free to run. Enterprise when it{" "}
              <span className="relative inline-block">
                pays for itself
                <span className="absolute -bottom-1 left-0 h-2 w-full bg-crow" aria-hidden />
              </span>
              .
            </h1>
            <p className="responsive-subtitle mt-5 max-w-xl">
              Crowkis Community is genuinely free, the full cache engine, real production use.
              Enterprise adds what larger teams need: unlimited tenants and cached answers, an LLM
              gateway with per-key budgets, and compliance reports built to SOC 2, ISO 27001, HIPAA
              and GDPR controls. It&apos;s not a checkout, it&apos;s a conversation.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <DemoLink where="enterprise-hero" className="btn-primary">
                Book a call
              </DemoLink>
              <Link href="/docker" className="btn-secondary">
                Run it free first
              </Link>
            </div>
            <p className="mt-5 font-mono text-xs text-ink-faint">
              public image is free · Enterprise is a separate licensed image · nothing phones home
            </p>
          </div>
          <div className="hidden md:block">
            <HeroArt variant={0} />
          </div>
        </div>
      </section>

      {/* the value */}
      <section className="section py-16 md:py-20">
        <div className="max-w-2xl">
          <p className="eyebrow">Put it in your stack</p>
          <h2 className="responsive-title mt-4">It changes the economics of your AI.</h2>
          <p className="responsive-subtitle mt-4">
            The same cache that&apos;s free to start becomes leverage at scale. Three things happen,
            in order.
          </p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {VALUE.map((v) => (
            <TiltCard key={v.n} className="h-full p-7" max={6}>
              <p className="font-mono text-sm font-bold text-crow">{v.n}</p>
              <h3 className="mt-3 font-display text-xl font-bold leading-snug">{v.title}</h3>
              <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">{v.body}</p>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* what enterprise unlocks */}
      <section className="border-y-2 border-ink bg-roost py-16 text-stone-200 md:py-20">
        <div className="section">
          <p className="eyebrow">What Enterprise adds</p>
          <h2 className="responsive-title mt-4 max-w-2xl !text-stone-50">
            The features that earn their keep.
          </h2>
          <p className="mt-4 max-w-2xl text-stone-400">
            Every one of these is built and ships in the Enterprise image today. On the free image these commands answer ERR ENTERPRISE.
          </p>
          <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-roost-line bg-roost-line sm:grid-cols-2">
            {FEATURES.map(([name, why]) => (
              <div key={name} className="h-full bg-roost-card p-5">
                <p className="flex items-start gap-2 font-display text-[15px] font-bold text-stone-100">
                  <span className="text-crow">→</span>
                  {name}
                </p>
                <p className="mt-2 pl-5 text-[13px] leading-relaxed text-stone-400">{why}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* comparison */}
      <section className="section py-16 md:py-20">
        <p className="eyebrow">Free vs Enterprise</p>
        <h2 className="responsive-title mt-4">Everything free includes, and where Enterprise begins.</h2>
        <div className="card-block mt-8 overflow-hidden !p-0">
          <div className="table-scroll">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b-2 border-ink bg-paper-deep font-display">
                  <th className="px-5 py-3.5 font-bold">Capability</th>
                  <th className="w-32 px-4 py-3.5 text-center font-bold">Free</th>
                  <th className="w-36 px-4 py-3.5 text-center font-bold text-crow">Enterprise</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((g) => (
                  <FragmentRows key={g.group} group={g.group} rows={g.rows} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="mt-6 text-center font-mono text-xs text-ink-faint">
          Free is not a trial. At its limits, new writes are refused with a message and nothing is deleted. Enterprise is for when you outgrow it.
        </p>
      </section>

      {/* how it works */}
      <section className="border-t-2 border-ink bg-paper-deep py-16 md:py-20">
        <div className="section">
          <p className="eyebrow">How you get there</p>
          <h2 className="responsive-title mt-4">No checkout. A conversation.</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {STEPS.map(([title, body], i) => (
              <div key={title} className="card-block p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-ink bg-crow font-mono text-base font-bold text-stone-50 shadow-block-sm">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-display text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section py-16 md:py-24">
        <div className="card-block flex flex-col items-center gap-5 p-10 text-center">
          <h2 className="max-w-2xl font-display text-3xl font-bold leading-tight sm:text-4xl">
            Put Crowkis in the stack. Watch the bill, and your week, get lighter.
          </h2>
          <p className="max-w-lg text-sm text-ink-soft">
            We&apos;ll run your own traffic through crowkis replay on a call and show you the savings
            before you spend anything.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <DemoLink where="enterprise-footer" className="btn-primary">
              Book the call
            </DemoLink>
            <Link href="/docker" className="btn-secondary">
              Or run it free now
            </Link>
          </div>
          <p className="mt-2 font-mono text-xs text-ink-faint">mohit.r@tarkova.com · subhraneel@tarkova.com</p>
        </div>
      </section>
    </SiteShell>
  );
}

function FragmentRows({ group, rows }: { group: string; rows: [string, string, string][] }) {
  return (
    <>
      <tr className="border-b border-ink-line bg-paper-deep/60">
        <td
          colSpan={3}
          className="px-5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-faint"
        >
          {group}
        </td>
      </tr>
      {rows.map(([cap, free, ent]) => (
        <tr key={cap} className="border-b border-ink-line last:border-0">
          <td className="px-5 py-2.5 text-ink-soft">{cap}</td>
          {[free, ent].map((cell, i) => (
            <td
              key={i}
              className={`px-4 py-2.5 text-center font-mono text-xs ${
                cell === ", " ? "text-ink-faint" : "font-semibold text-ink"
              }`}
            >
              {cell}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
