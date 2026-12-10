import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  DocTitle,
  DocH2,
  DocP,
  DocCode,
  DocNote,
  DocTable,
  DocPager,
} from "@/components/layout/docs-shell";

export const metadata: Metadata = {
  title: "Crowkis dashboard and metrics",
  description:
    "A tour of the read-only Crowkis dashboard, view by view, with filters, shareable links, CSV export, the metrics history API and Prometheus metrics.",
  alternates: { canonical: "/docs/dashboard" },
  openGraph: {
    title: "Crowkis dashboard and metrics | Crowkis docs",
    description:
      "A tour of the read-only Crowkis dashboard, view by view, with filters, shareable links, CSV export, the metrics history API and Prometheus metrics.",
    url: "/docs/dashboard",
    type: "article",
  },
  keywords: [
    "LLM cache dashboard",
    "semantic cache hit rate metrics",
    "LLM cost savings dashboard",
    "Crowkis Prometheus metrics",
    "cache metrics history API",
    "per tenant LLM spend",
  ],
};

const code = (text: string) => <code className="inline">{text}</code>;

function Shot({ src, alt, caption }: { src: string; alt: string; caption: string }) {
  return (
    <figure className="mt-6">
      <Image
        src={src}
        alt={alt}
        width={1600}
        height={1000}
        sizes="(min-width: 1024px) 768px, 100vw"
        className="w-full rounded-lg border border-ink/15"
      />
      <figcaption className="mt-2 text-sm text-ink-soft">{caption}</figcaption>
    </figure>
  );
}

export default function DashboardDocsPage() {
  return (
    <article>
      <DocTitle
        eyebrow="Using Crowkis"
        title="Dashboard and metrics"
        lead="Every Crowkis server ships a dashboard on port 6384. It shows what the cache saved, how often it answered, how fast, what it refused, and for which tenant and model. It is read-only and needs no key. This page walks through each view with real screenshots, then shows the same numbers over HTTP for your own tools."
      />

      <DocH2 id="open">Open it</DocH2>
      <DocP>Start Crowkis as in the quick start, then open the dashboard in a browser:</DocP>
      <DocCode
        title="shell"
        code={`docker run -d --name crowkis -p 127.0.0.1:6383:6383 -p 127.0.0.1:6384:6384 \\
  -e CROWKIS_PROTECTED_MODE=off -e CROWKIS_MANAGEMENT_BIND_HOST=0.0.0.0 \\
  -v crowkis-data:/data crowkis/crowkis:latest

open http://localhost:6384        # or paste the address into any browser`}
      />
      <DocP>
        The dashboard only shows; it never changes anything. The screenshots on this page come from
        a Community server that had just answered under 200 requests for three tenants (
        {code("acme-support")}, {code("globex-docs")}, {code("initech-billing")}) and two models (
        {code("gpt-4o-mini")}, {code("llama-3.1-70b")}), including a few misses and two refused writes.
      </DocP>

      <DocH2 id="layout">How the screen is laid out</DocH2>
      <DocP>
        The sidebar on the left groups the views: Monitor, Teams and spend, Operate, Reference. Below
        them, a card shows the edition and how much of the Community limits is used (entries out of
        50,000, tenants out of 3). At the bottom, Customize hides or shows sections, and three
        buttons pick the theme: system, light or dark. Both choices are remembered by your browser.
      </DocP>
      <DocP>
        The bar across the top holds the filters. They apply to every view that can use them.
      </DocP>
      <DocTable
        head={["Filter", "Choices"]}
        rows={[
          ["Time range", "24h, 7d, 1M (Community); 3M, 6M and 1Y are Enterprise and show a lock"],
          ["Tenant", "All, or one tenant"],
          ["Model", "All, or one model"],
          ["Events", "All, exact hits, dual hits, structural hits, vector hits, reasoning hits, misses, writes, blocked"],
          ["Currency", "USD, EUR, GBP, INR, JPY (converted at fixed rates built into the dashboard, not live exchange rates)"],
        ]}
      />

      <DocH2 id="overview">Overview</DocH2>
      <DocP>The first screen: what Crowkis is saving, serving and refusing.</DocP>
      <Shot
        src="/docs/dashboard/overview.png"
        alt="Crowkis dashboard Overview view in light mode: Saved by Crowkis shows $0.02 over the last 30 days, 1,225 tokens saved, a 60.9% hit rate from 53 of 87 lookups, and live totals of 132 requests, 47.91 ms average latency and 2 security blocks."
        caption="Overview: savings at the top, live totals below, and a suggested next action."
      />
      <DocTable
        head={["Part", "How to read it"]}
        rows={[
          ["Saved by Crowkis", "Money and tokens saved, the hit rate, and how many answers never reached your model provider. It is marked Estimated: money is tokens saved at one flat rate for every model, and the card says which rate."],
          ["Live totals", "Requests, cache hit rate, tokens generated, average latency and security blocks since the server last started, for the whole node."],
          ["Next action", "One thing worth doing now. Here: two requests were refused, with a link that opens the activity log filtered to blocked."],
          ["Usage over time", "Requests and hits per hour or per day for the selected range. History begins when 0.5.2 first ran on the node; earlier days show zero."],
        ]}
      />
      <DocP>
        Use it to answer one question each morning: is the hit rate holding, and did anything get
        refused?
      </DocP>

      <DocH2 id="performance">Performance</DocH2>
      <Shot
        src="/docs/dashboard/performance.png"
        alt="Crowkis dashboard Performance view over the last 24 hours: a stacked bar chart of the hit mix by hour, with exact 43 hits (53.1%), vector 30 (37.0%), dual 8 (9.9%), structural and reasoning 0, plus average latency and security block charts below."
        caption="Performance: which layer answered each hit, latency and security blocks over time."
      />
      <DocP>
        The hit mix shows which layer answered each hit: exact (the same question), vector (a
        question with the same meaning), structural, dual or reasoning. Below it, average latency
        (with the average confidence of hits) and security blocks over time. Every chart has a
        Table view underneath with the same numbers. A rising share of vector hits means people
        rephrase and Crowkis still finds the answer; a latency jump or a spike of blocks is worth a
        look in Activity.
      </DocP>

      <DocH2 id="curva">Curva</DocH2>
      <Shot
        src="/docs/dashboard/curva.png"
        alt="Crowkis dashboard Curva view showing that Curva is off on this node, with instructions to run crowkis curva setup or set CROWKIS_CURVA_URL, CROWKIS_CURVA_KEY and CROWKIS_CURVA_MODEL, and an empty history panel."
        caption="Curva: off on this node, so the view says how to turn it on."
      />
      <DocP>
        Curva is Crowkis&apos;s decision engine. It asks a model you choose how long each stored
        answer stays correct and whether it is safe to share. This view shows what Curva cost, the
        model it uses and what it decided, per day, for 7 days, 30 days, or (Enterprise) 3 months
        and a year. When Curva is off, as here, the view tells you how to turn it on:{" "}
        {code("crowkis curva setup")}, or in Docker the {code("CROWKIS_CURVA_URL")},{" "}
        {code("CROWKIS_CURVA_KEY")} and {code("CROWKIS_CURVA_MODEL")} variables.
      </DocP>

      <DocH2 id="voice">Voice</DocH2>
      <DocP>
        Speech served from the cache instead of being spoken again. With the Voice add-on (an
        Enterprise add-on) it shows speech served from the cache in seconds and minutes, clips, the
        audio hit rate, answers replayed as streams, what the voice SDK reports, and each
        tenant&apos;s figures. On Community it shows one card explaining the add-on and a link to{" "}
        <Link href="/docs/editions" className="font-semibold text-crow underline underline-offset-2">
          Editions and licence
        </Link>
        .
      </DocP>

      <DocH2 id="activity">Activity</DocH2>
      <Shot
        src="/docs/dashboard/activity.png"
        alt="Crowkis dashboard Activity view: the live operations log listing events with time, tenant, command such as CGET VECTOR, CGET DUAL, VERIFY_MISS or BLOCK stage0, model, confidence around 0.98, latency in milliseconds, and query previews shown as redacted."
        caption="Activity: every cache event as it happens. The blocked write is marked in red."
      />
      <DocP>
        The live operations log: newest events first, with time (UTC), tenant, what happened, model,
        confidence, latency and a query preview. It follows the tenant, model and event filters, has
        a search box, and a Pause button that freezes the list while you read. Query previews show{" "}
        {code("[redacted]")} unless you turn previews on. Use it when a user says &quot;I got the
        wrong answer&quot;: filter to their tenant and look at what was served and how confident
        Crowkis was.
      </DocP>

      <DocH2 id="tenants">Tenants and models</DocH2>
      <Shot
        src="/docs/dashboard/tenants.png"
        alt="Crowkis dashboard Tenants and models view: a tenants table with acme-support at 73 requests and 41.1% hit rate, globex-docs at 37 requests and 40.5%, initech-billing at 22 requests and 36.4%, with tokens saved, money saved, blocked and average confidence; below, a models table for gpt-4o-mini and llama-3.1-70b with hits, tokens saved and cost avoided."
        caption="Tenants and models: who the cache is working for, with an Export CSV button."
      />
      <DocP>
        One row per tenant (requests, hit rate, tokens saved, money saved, blocked writes, average
        confidence) and one row per model (hits, tokens saved, cost avoided, price per 1K). A tenant
        with blocked writes is flagged &quot;security attention&quot;. Both tables count since the
        server started. Export CSV saves the tenants table for a spreadsheet; tenant names that
        start with {code("=")}, {code("+")}, {code("-")} or {code("@")} are quoted, so a spreadsheet
        never runs them as formulas.
      </DocP>

      <DocH2 id="spend">Spend</DocH2>
      <Shot
        src="/docs/dashboard/spend.png"
        alt="Crowkis dashboard Spend view: budget guardrails table with each tenant's status Normal, percent used, tokens today, a 1M daily limit, spend today and cache bias Baseline; below, an Enterprise chargeback card that is not in the free image."
        caption="Spend: today's budget state per tenant; chargeback is Enterprise."
      />
      <DocP>
        Budget guardrails show, per tenant, today&apos;s tokens and spend against its daily limit
        and its status. Enterprise adds chargeback: what each internal team saved, requested and got
        blocked on, with its own CSV export for finance.
      </DocP>

      <DocH2 id="storage">Storage</DocH2>
      <Shot
        src="/docs/dashboard/storage.png"
        alt="Crowkis dashboard Storage view: CPU, RAM, disk and uptime tiles; a storage footprint with 31 vector index entries, a 90.7 KB memtable, 0 SSTables and an empty 64 MB block cache; activity since restart with 43 writes recorded, 0 evictions and 1 PII scrub."
        caption="Storage: the node's health and Crowkis's own storage engine."
      />
      <DocP>
        CPU, memory, disk and uptime of the node, then the storage engine: vector index entries,
        the in-memory write buffer, on-disk tables by level and the block cache. Activity since
        restart counts writes, evictions, PII scrubs, webhook invalidations, reasoning reuses and
        dedup savings. Further down, a live system map shows how requests flow. Watch RAM against{" "}
        {code("CROWKIS_MEMORY_LIMIT")} and disk as the cache grows.
      </DocP>

      <DocH2 id="migration">Migration</DocH2>
      <DocP>
        Progress of a model-version migration across the cache: rolling a new model version over
        cached answers in batches, with dry runs, without throwing the cache away. Migration and
        canary rollouts are Enterprise, so on Community this view shows one card that explains them.
      </DocP>

      <DocH2 id="license">License</DocH2>
      <Shot
        src="/docs/dashboard/license.png"
        alt="Crowkis dashboard License view on the free image, marked Community, explaining that everything on the dashboard is free and that the paid image adds more, with a link to Enterprise at crowkis.com."
        caption="License: the plan this node runs, read from the checked licence."
      />
      <DocP>
        The plan, customer and expiry of the licence the server checked at start. It cannot install
        or change a licence, and it never shows the key. On an Enterprise node an ENTERPRISE plate
        appears next to the logo and the plan and expiry show in the sidebar.
      </DocP>

      <DocH2 id="commands">Commands</DocH2>
      <DocP>
        A cheat sheet of every Crowkis command this node answers, with its syntax and what it does,
        and a search box. It is a quick reference; the full one, with Free and Enterprise marks, is
        the{" "}
        <Link href="/docs/commands" className="font-semibold text-crow underline underline-offset-2">
          command reference
        </Link>
        .
      </DocP>

      <DocH2 id="dark-mode">Dark mode</DocH2>
      <Shot
        src="/docs/dashboard/overview-dark.png"
        alt="The Crowkis dashboard Overview view in dark mode, with white text on a near-black background and the same savings and live totals cards."
        caption="The same Overview in dark mode, chosen with the moon button or by the system setting."
      />

      <DocH2 id="share">Share a view by link</DocH2>
      <DocP>
        The view and every filter live in the page address, so you can bookmark a view or send it
        to a colleague. Defaults are left out to keep the address short.
      </DocP>
      <DocTable
        head={["Parameter", "Values", "Default"]}
        rows={[
          [code("view"), "overview, performance, curva, voice, activity, tenants, spend, storage, migration, license, commands", "overview"],
          [code("range"), "24h, 7d, 30d, 90d, 180d, 365d", "30d"],
          [code("tenant"), "a tenant name, or all", "all"],
          [code("model"), "a model name, or all", "all"],
          [code("hits"), "exact, dual, structural, vector, reasoning, miss, write, blocked, all", "all"],
          [code("currency"), "USD, EUR, GBP, INR, JPY", "USD"],
          [code("decide"), "the Curva history range", "30d"],
        ]}
      />
      <DocCode
        title="url"
        code={`http://localhost:6384/?view=performance&range=24h
http://localhost:6384/?view=activity&tenant=acme-support&hits=blocked`}
      />

      <DocH2 id="history-api">Metrics history API</DocH2>
      <DocP>
        Every lookup, write and block also counts into hourly buckets (kept 48 hours) and daily
        buckets (kept 400 days), for the node, per tenant and per model. The history survives
        restarts and holds counts and tenant names only, never question text. Read it with one
        GET, no key needed:
      </DocP>
      <DocCode
        title="shell"
        code={`curl "http://127.0.0.1:6384/api/metrics/history?range=24h&tenant=acme-support"`}
      />
      <DocCode
        title="json"
        code={`{
  "range": "24h", "bucket": "hour", "tenant": "acme-support", "model": null,
  "from": 1796803200, "to": 1796886000, "history_starts": 1796860800,
  "points": [
    {
      "t": 1796886000,
      "requests": 93, "hits": 37, "misses": 29, "blocked": 1,
      "exact_hits": 26, "vector_hits": 11, "structural_hits": 0, "dual_hits": 0, "reasoning_hits": 0,
      "tokens_saved": 880, "tokens_generated": 600, "usd_saved": 0.0132,
      "latency_ms_sum": 3348.79, "latency_count": 66,
      "confidence_sum": 36.49, "confidence_count": 37
    }
  ]
}`}
      />
      <DocP>
        Trimmed: the real reply has one point per hour, oldest first, with zeros where nothing
        happened. Hit rate is {code("hits / (hits + misses)")}; average latency is{" "}
        {code("latency_ms_sum / latency_count")}.
      </DocP>
      <DocTable
        head={["Parameter", "Values"]}
        rows={[
          [code("range"), <span key="r">{code("24h")} (hourly), {code("7d")}, {code("30d")} (default), and on Enterprise {code("90d")}, {code("180d")}, {code("365d")} (daily). Anything else is {code("400")}.</span>],
          [code("from"), <span key="f">With {code("to")}, whole UTC days ({code("YYYY-MM-DD")} or epoch seconds) instead of {code("range")}.</span>],
          [code("tenant"), "One tenant's series."],
          [code("model"), <span key="m">One model&apos;s series, summed over every tenant. Requests that named no model are under {code("unknown")}.</span>],
        ]}
      />
      <DocCode
        title="shell"
        code={`curl "http://127.0.0.1:6384/api/metrics/history?range=7d&tenant=acme-support&model=gpt-4o-mini"
# {"error":"invalid_filter","message":"tenant and model cannot be combined"}

curl "http://127.0.0.1:6384/api/metrics/history?range=90d"     # on Community
# {"capability":"longer history (3, 6 and 12 months)","current_edition":"community",
#  "error":"enterprise_license_required", ...}`}
      />
      <DocP>
        The whole dashboard snapshot is one object at {code("/api/metrics")}. Every read endpoint is
        listed in the metrics API reference in the Crowkis repository ({code("crowkis.docs/METRICS_API.md")}).
      </DocP>

      <DocH2 id="prometheus">Prometheus</DocH2>
      <DocP>
        {code("/metrics")} serves the same counters in Prometheus text format, with no key. Point a
        scrape job at port 6384.
      </DocP>
      <DocCode
        title="shell"
        code={`curl -s http://127.0.0.1:6384/metrics | grep -v '^#' | head -20
# crowkis_requests_total 187
# crowkis_lookups_total 144
# crowkis_writes_total 43
# crowkis_cache_hits_total 81
# crowkis_cache_misses_total 61
# crowkis_tokens_saved_total 1834
# crowkis_cost_saved_usd_total 0.027510
# crowkis_request_latency_ms 48.621
# crowkis_confidence_scores 0.985321
# crowkis_cache_entries_total 128
# crowkis_memory_usage_bytes 4226809856
# crowkis_exact_hits_total 43
# crowkis_vector_hits_total 30
# crowkis_structural_hits_total 0
# crowkis_dual_hits_total 8
# crowkis_reasoning_hits_total 0
# crowkis_multimodal_hits_total 0
# crowkis_image_hits_total 0
# crowkis_security_blocked_total 2
# crowkis_trust_rejections_total 0`}
      />
      <DocCode
        title="prometheus.yml"
        code={`scrape_configs:
  - job_name: crowkis
    static_configs:
      - targets: ["crowkis.internal:6384"]`}
      />
      <DocP>
        The {code("_total")} series count since the server started; use {code("rate()")} in
        Prometheus to chart them. For history across restarts, use the metrics history API above.
      </DocP>

      <DocH2 id="reach">Reaching the dashboard from another machine</DocH2>
      <DocP>
        Inside the container the management port listens on loopback only.{" "}
        {code("CROWKIS_MANAGEMENT_BIND_HOST=0.0.0.0")} lets Docker publish it. Publish it as{" "}
        {code("127.0.0.1:6384:6384")} to keep it on your own machine, which is the safe default.
      </DocP>
      <DocP>
        To open it under a company name, such as {code("https://crowkis.yourco.com")}, list that
        name once:
      </DocP>
      <DocCode
        title=".env"
        code={`CROWKIS_MANAGEMENT_BIND_HOST=0.0.0.0
CROWKIS_MANAGEMENT_ALLOWED_HOSTS=crowkis.yourco.com`}
      />
      <DocP>
        A browser that opens the dashboard under a name that is not {code("localhost")}, an IP
        address or a listed name gets {code("401")}, and the reply names this variable. This stops
        a malicious website from reading your dashboard through your own browser. curl, Prometheus
        and the SDKs are not affected.
      </DocP>
      <DocNote>
        Anyone who can reach port 6384 can read the dashboard, so keep it on a private network and
        serve it over HTTPS when it leaves the machine. The details are in{" "}
        <Link href="/docs/security#dashboard" className="font-semibold text-crow underline underline-offset-2">
          Security and privacy
        </Link>
        .
      </DocNote>

      <DocPager prev={["LangChain and frameworks", "/docs/frameworks"]} next={["Commands", "/docs/commands"]} />
    </article>
  );
}
