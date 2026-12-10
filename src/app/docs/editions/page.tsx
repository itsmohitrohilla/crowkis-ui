import { Metadata } from "next";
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
  title: "Crowkis editions: Community and Enterprise",
  description:
    "What the free Community edition of Crowkis includes, its limits of 3 tenants and 50,000 answers, what Enterprise adds, and how an Enterprise licence is installed.",
  alternates: { canonical: "/docs/editions" },
  openGraph: {
    title: "Crowkis editions: Community and Enterprise | Crowkis docs",
    description:
      "What the free Community edition of Crowkis includes, its limits of 3 tenants and 50,000 answers, what Enterprise adds, and how an Enterprise licence is installed.",
    url: "/docs/editions",
    type: "article",
  },
  keywords: [
    "free LLM cache",
    "self-hosted semantic cache free",
    "Crowkis Community edition",
    "Crowkis Enterprise licence",
    "crowkis license install",
    "LLM cache enterprise features",
  ],
};

const code = (text: string) => <code className="inline">{text}</code>;
const yes = "yes";

export default function EditionsDocsPage() {
  return (
    <article>
      <DocTitle
        eyebrow="Reference"
        title="Editions and licence"
        lead="Crowkis comes in two editions. Community is free, needs no key, and is the public Docker image. Enterprise is a separate licensed image with no limits and more features. This page shows what each one does, what happens at the Community limits, and how an Enterprise customer installs a licence."
      />

      <DocH2 id="which">Which edition am I running?</DocH2>
      <DocP>
        If you pulled {code("crowkis/crowkis")} from Docker Hub, you run Community. Ask the server
        itself:
      </DocP>
      <DocCode
        title="shell"
        code={`docker exec crowkis crowkis license info
# Crowkis license summary
#   file:        /etc/crowkis/license.json
#   edition:     community
#   customer:    community
#   expires:     never (perpetual or Community)
#   validity:    Valid
#   max tenants: 3
#   max entries: 50000
#   over a limit: writes are refused and only the newest 50000 entries of the first 3
#   tenants are served; nothing is deleted, and a licence serves it all again`}
      />
      <DocP>
        {code("crowkis license status")} prints the same. Over the cache port,{" "}
        {code("CINFO license")} answers too, and adds how many entries are being served:
      </DocP>
      <DocCode
        title="shell"
        code={`redis-cli -p 6383 CINFO license
# # license
# edition:community
# customer:community
# expires:never
# days_remaining:n/a
# max_tenants:3
# max_entries:50000
# served_entries:31
# paused_tenants:`}
      />

      <DocH2 id="compare">Community and Enterprise side by side</DocH2>
      <DocTable
        head={["", "Community (public image)", "Enterprise"]}
        rows={[
          ["Price", "free", <a key="p" href="https://www.crowkis.com/enterprise" className="font-semibold text-crow underline underline-offset-2">talk to us</a>],
          ["Tenants", "3", "unlimited"],
          ["Cached answers", "50,000", "unlimited"],
          ["Meaning-based cache (CSET, CGET, CSIM), freshness and TTL", yes, yes],
          ["Agent memory and sessions (CMEM*, CSESSION*)", yes, yes],
          ["Privacy: PII redaction and erasure", yes, yes],
          ["Curva decision engine (CDECISION, CNOTICE)", yes, yes],
          ["Read-only dashboard, read APIs, Prometheus metrics", yes, yes],
          ["Metrics history", "24 hours, 7 days, 1 month", "also 3, 6 and 12 months"],
          ["Python and Node SDKs, basic voice cache in the SDKs", yes, yes],
          ["CLI basics: status, top, tail, backup and restore, doctor, init, replay", yes, yes],
          ["Pinned answers (CPIN), tool-result cache (CTOOLSET, CTOOLGET)", "", yes],
          ["Reasoning reuse (CTHINK, CREUSE), near-duplicate folding (CDEDUP)", "", yes],
          ["Source-linked purge (CSOURCE), webhook writes", "", yes],
          ["Guardrails (CGUARD, COUTCHECK), prompt versioning and A/B (CPROMPT)", "", yes],
          ["Online evals (CEVAL), document search (CDOC), image queries", "", yes],
          ["Per-key budgets (CBUDGET) and rate limits (CKEYLIMIT), LLM gateway", "", yes],
          ["Model migration and canaries, chargeback, FinOps and insights", "", yes],
          ["Compliance exports: audit export, recorder, SOC 2 / HIPAA / GDPR reports", "", yes],
          ["Voice add-on (spoken answers replayed from the cache)", "", "add-on"],
        ]}
      />
      <DocNote>
        The Voice add-on is an add-on to Enterprise. The licence key says whether it is included.
        Without it, the Python and Node SDKs keep their free basic audio cache.
      </DocNote>

      <DocH2 id="limits">What happens at the Community limits</DocH2>
      <DocP>
        Community holds 3 tenants and 50,000 cached answers. At a limit, Crowkis refuses new writes
        with a message that says so. It never deletes anything because of a limit, and every read
        keeps working.
      </DocP>
      <DocCode
        title="shell"
        code={`# a node that already has 3 tenants; this write names a fourth
redis-cli -p 6383 CSET "What is the capital of Japan?" "The capital of Japan is Tokyo." TENANT fourth-team
# ERR Community edition tenant cap reached (3 tenants): this write is for a new tenant and was
# not stored. Write under an existing tenant, or upgrade to Enterprise for unlimited tenants:
# https://crowkis.com`}
      />
      <DocTable
        head={["State", "Writes", "Reads"]}
        rows={[
          ["Under 50,000 answers and 3 tenants", "admitted", "everything"],
          ["At 50,000 answers", "refused (cap reached)", "everything"],
          ["Over a limit (after an upgrade from an older version that allowed more)", "refused", <span key="o">the newest 50,000 answers of the first 3 tenants; other tenants answer {code("-TENANTPAUSED")} and keep their data</span>],
          ["Back under the limits", "admitted", "everything again, on the next request"],
        ]}
      />
      <DocP>
        A paused tenant&apos;s data is kept. Delete, flush, PII erasure, backup and export still
        reach every entry and tenant. The sidebar of the dashboard shows how close you are
        (for example &quot;Entries 31 / 50,000&quot; and &quot;Tenants 3 / 3&quot;).
      </DocP>

      <DocH2 id="enterprise-reply">The ERR ENTERPRISE reply</DocH2>
      <DocP>
        An Enterprise command on Community answers {code("ERR ENTERPRISE")} and changes nothing:
      </DocP>
      <DocCode
        title="shell"
        code={`redis-cli -p 6383 CPIN "What is the capital of France?" "Paris" TENANT globex-docs
# ERR ENTERPRISE Pinned answers is an Enterprise feature. Install a licence:
# crowkis license install <file>, or set CROWKIS_LICENSE_KEY.

redis-cli -p 6383 CTHINK "What is 15 percent of 2340?" "Step 1: 15 percent is 0.15. Step 2: 0.15 times 2340 is 351." TENANT globex-docs
# ERR ENTERPRISE Reasoning reuse is an Enterprise feature. Install a licence:
# crowkis license install <file>, or set CROWKIS_LICENSE_KEY.`}
      />
      <DocP>
        Over HTTP the same refusal is {code("402")}, and over gRPC it is{" "}
        {code("PERMISSION_DENIED")}. For example, asking the metrics history for 3 months on
        Community:
      </DocP>
      <DocCode
        title="shell"
        code={`curl "http://127.0.0.1:6384/api/metrics/history?range=90d"
# {"capability":"longer history (3, 6 and 12 months)","current_edition":"community",
#  "error":"enterprise_license_required",
#  "message":"Longer history (3, 6 and 12 months) is an Enterprise feature", ...}`}
      />

      <DocH2 id="no-unlock">A licence does nothing in the public image</DocH2>
      <DocP>
        The public image is built without the Enterprise code and carries no key to check a licence
        with. Whatever licence you give it, it runs as Community, and says so in its log:
      </DocP>
      <DocCode
        title="shell"
        code={`docker run -d --name crowkis -e CROWKIS_LICENSE_KEY=CRWK-... crowkis/crowkis:latest
docker logs crowkis
# crowkis: CROWKIS_LICENSE_KEY is set but this is the free build, which carries no license
# verifying key ... running as community. Paid entitlements need the licensed image`}
      />
      <DocP>
        Enterprise runs from a separate licensed image, which an Enterprise customer receives with
        their licence. The &quot;Install a licence&quot; hint in the {code("ERR ENTERPRISE")} reply
        applies to that image.
      </DocP>

      <DocH2 id="install">Installing a licence (Enterprise image)</DocH2>
      <DocP>
        A licence key is one line that starts with {code("CRWK-")}. It is signed, so it cannot be
        made or changed without Crowkis&apos;s private key, and it reads as noise. Every way of
        installing it goes through the same signature check. A fake or altered licence runs as
        Community with one clear log line and never stops the cache. Pick one of three ways.
      </DocP>
      <DocP>1. Environment, for Docker and {code(".env")}:</DocP>
      <DocCode
        title=".env"
        code={`CROWKIS_LICENSE_KEY=CRWK-XXXXX-XXXXX-...`}
      />
      <DocP>
        Run {code("chmod 600 .env")}. When both a key and a licence file are set, the key wins and
        the server says so in one start-up line.
      </DocP>
      <DocP>2. Command line, which checks the signature before it saves:</DocP>
      <DocCode
        title="shell"
        code={`crowkis license install license.json    # first time
crowkis license update --file license.json   # renewals
crowkis license info                     # what is installed`}
      />
      <DocP>
        3. Kubernetes: put the key in a Secret and expose it as {code("CROWKIS_LICENSE_KEY")}, or
        mount the licence file at {code("/etc/crowkis/license.json")}.
      </DocP>
      <DocCode
        title="yaml"
        code={`# deployment.yaml, under the crowkis container
env:
  - name: CROWKIS_LICENSE_KEY
    valueFrom:
      secretKeyRef:
        name: crowkis-license-key
        key: CROWKIS_LICENSE_KEY`}
      />
      <DocP>
        The dashboard&apos;s License view shows the plan, customer and expiry of the checked
        licence. It cannot install or change one, and the key is never shown on the dashboard or in
        logs. A licence that lapses is held, not discarded, so renewing it restores everything.
        Enterprise and Trial licences keep working through a 14-day grace period after expiry.
      </DocP>

      <DocH2 id="talk">Getting Enterprise</DocH2>
      <DocP>
        Crowkis does not publish prices. To talk about Enterprise, the Voice add-on, or the number
        of machines you need, go to{" "}
        <a href="https://www.crowkis.com/enterprise" className="font-semibold text-crow underline underline-offset-2">
          crowkis.com/enterprise
        </a>
        . To see how Crowkis keeps data safe in either edition, read{" "}
        <Link href="/docs/security" className="font-semibold text-crow underline underline-offset-2">
          Security and privacy
        </Link>
        .
      </DocP>

      <DocPager prev={["Security and privacy", "/docs/security"]} next={["Questions and answers", "/docs/faq"]} />
    </article>
  );
}
