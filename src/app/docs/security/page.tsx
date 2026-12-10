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
  title: "Security and privacy in Crowkis",
  description:
    "How Crowkis protects a shared LLM cache: one write token, protected mode, tenant and model isolation, write checks, redaction, audit trail and erasure.",
  alternates: { canonical: "/docs/security" },
  openGraph: {
    title: "Security and privacy in Crowkis | Crowkis docs",
    description:
      "How Crowkis protects a shared LLM cache: one write token, protected mode, tenant and model isolation, write checks, redaction, audit trail and erasure.",
    url: "/docs/security",
    type: "article",
  },
  keywords: [
    "LLM cache security",
    "semantic cache tenant isolation",
    "cache poisoning protection",
    "PII redaction LLM cache",
    "right to erasure cache",
    "self-hosted LLM cache audit log",
    "Crowkis auth token",
  ],
};

const code = (text: string) => <code className="inline">{text}</code>;

export default function SecurityDocsPage() {
  return (
    <article>
      <DocTitle
        eyebrow="Reference"
        title="Security and privacy"
        lead="A cache that reuses answers must never hand one customer's answer to another, never store a wrong answer, and never keep personal details it should not. This page shows how Crowkis does each of those, with commands you can run, and ends with a short hardening checklist."
      />

      <DocH2 id="short-version">The short version</DocH2>
      <DocP>
        Crowkis has one secret, {code("CROWKIS_AUTH_TOKEN")}. It protects every write. Reading the
        dashboard needs no key, so keep the dashboard port on a private network. Every answer
        belongs to one tenant (a tenant is one customer or app whose cached answers are kept apart
        from everyone else&apos;s) and to one model. Crowkis checks every answer before it stores
        it, and keeps personal details out of the shared cache.
      </DocP>
      <DocP>
        Here is the most common setup: a token, the cache reachable from other machines, and the
        dashboard kept on this one.
      </DocP>
      <DocCode
        title="shell"
        code={`TOKEN=$(openssl rand -hex 32)
docker run -d --name crowkis -p 6383:6383 -p 127.0.0.1:6384:6384 \\
  -e CROWKIS_AUTH_TOKEN=$TOKEN -e CROWKIS_MANAGEMENT_BIND_HOST=0.0.0.0 \\
  -v crowkis-data:/data crowkis/crowkis:latest

redis-cli -p 6383 GET greeting
# NOAUTH Authentication required

redis-cli -p 6383 -a $TOKEN --no-auth-warning CGET "Which city is the capital of France?" TENANT globex-docs
# The capital of France is Paris.   (once that answer is cached)`}
      />

      <DocH2 id="token">One token protects writes</DocH2>
      <DocP>
        Version 0.5.2 has no admin key, no users, no roles and no per-user API keys. One token per
        server, {code("CROWKIS_AUTH_TOKEN")}, covers all of this:
      </DocP>
      <DocTable
        head={["Where", "What the token does"]}
        rows={[
          ["Cache port 6383", <span key="a">Clients send {code("AUTH <token>")} (or {code("HELLO 3 AUTH ...")}) before other commands.</span>],
          ["Management HTTP on 6384", "Every route that changes something (anything that is not a GET) needs it."],
          ["Content exports on 6384", "Cache entries, audit and recorder exports, compliance reports and export, and the PII report need it, even though they are reads."],
          ["gRPC on 6385", "Every method needs it."],
          ["LLM gateway", <span key="d">{code("POST /v1/chat/completions")} needs it.</span>],
        ]}
      />
      <DocP>
        Make it long and random ({code("openssl rand -hex 32")}), keep it in {code(".env")}, and run{" "}
        {code("chmod 600 .env")}. A token under 32 characters logs a warning. Over HTTP, send it as{" "}
        {code("Authorization: Bearer <token>")}; {code("X-Crowkis-Api-Key: <token>")} also works, so
        0.5.1 SDKs keep working.
      </DocP>
      <DocCode
        title="python"
        code={`import os
from crowkis import CrowkisClient

cache = CrowkisClient("127.0.0.1", 6383, tenant="globex-docs",
                      auth_token=os.environ["CROWKIS_AUTH_TOKEN"])
print(cache.cget("Which city is the capital of France?"))
# b'The capital of France is Paris.'`}
      />
      <DocP>What a client sees when the token is wrong or missing:</DocP>
      <DocCode
        title="shell"
        code={`redis-cli -p 6383 -a wrongtoken --no-auth-warning PING
# AUTH failed: WRONGPASS invalid username-password pair

curl -X DELETE -H "Authorization: Bearer nope" http://127.0.0.1:6384/api/v1/cache/entries/x
# {"error":"unauthorized","message":"Missing or wrong token. Send Authorization: Bearer <token> (CROWKIS_AUTH_TOKEN)."}

# On a server with no token set, every HTTP write is refused:
# {"error":"unauthorized","message":"Writes need CROWKIS_AUTH_TOKEN, which is not set on this server. Set it and restart."}`}
      />

      <DocH2 id="protected-mode">Protected mode</DocH2>
      <DocP>
        With no token set, Crowkis refuses every command from a connection that does not come from
        loopback (the same machine). The client gets {code("-DENIED")} and Crowkis closes the
        connection. Clients on the same machine still work.
      </DocP>
      <DocCode
        title="shell"
        code={`redis-cli -h <crowkis-host> -p 6383 PING      # no token set on the server
# DENIED Crowkis is in protected mode: no CROWKIS_AUTH_TOKEN is configured and this
# connection is not from loopback. Set CROWKIS_AUTH_TOKEN to allow authenticated remote
# access, connect from loopback, or set CROWKIS_PROTECTED_MODE=off to accept
# unauthenticated remote connections`}
      />
      <DocP>
        {code("CROWKIS_PROTECTED_MODE=off")} turns this check off. Use it only when the ports are
        published on {code("127.0.0.1")}, as in the quick start, so nothing outside your machine can
        reach them. Loopback is a default, not the boundary. The token is the boundary.
      </DocP>
      <DocNote>
        The examples below were run against a local server started as in the quick start (ports on{" "}
        {code("127.0.0.1")}, no token). When your server has a token, add{" "}
        {code("-a $TOKEN --no-auth-warning")} to each {code("redis-cli")} line.
      </DocNote>

      <DocH2 id="dashboard">The dashboard and the management port</DocH2>
      <DocP>
        The dashboard on port 6384 is read-only. It never changes anything, and it needs no key.
        Anyone who can reach the port can read the dashboard and every read-only API, and what they
        see can include short previews of cached questions. By default{" "}
        {code("CROWKIS_LOG_QUERY_PREVIEWS=0")} keeps previews out of logs, and the activity log
        shows {code("[redacted]")} in their place. Still, treat the port as private.
      </DocP>
      <DocP>Crowkis protects the port in four ways:</DocP>
      <DocTable
        head={["Protection", "What it means"]}
        rows={[
          ["Loopback by default", <span key="a">The port listens only on the machine itself. {code("CROWKIS_MANAGEMENT_BIND_HOST=0.0.0.0")} lets Docker publish it; publish it as {code("127.0.0.1:6384:6384")} unless other machines must reach it.</span>],
          ["Origin check", <span key="b">A request with no key sent by a web page on another site (its {code("Origin")} is not the address it was sent to) gets {code("401")}.</span>],
          ["Host check", <span key="c">A browser request with no key is answered only when it is addressed to {code("localhost")}, an IP address, or a name in {code("CROWKIS_MANAGEMENT_ALLOWED_HOSTS")}. This stops a page from pointing a name of its own at your machine and reading the dashboard through your browser.</span>],
          ["Rate limit", "Callers without the token are limited per client address, and together share a ceiling of eight times one address's allowance."],
        ]}
      />
      <DocCode
        title="shell"
        code={`curl -H "Origin: https://evil.example" http://127.0.0.1:6384/api/metrics
# {"error":"unauthorized","reason":"this request was sent by a page on another site:
#  its Origin is not the Host it was sent to","remedy":"open the dashboard at its own
#  address; behind a proxy, pass the browser's Host header through unchanged
#  (for nginx: proxy_set_header Host $http_host)"}

curl -H "Host: dash.example.com" -H "Sec-Fetch-Site: same-origin" http://127.0.0.1:6384/api/metrics
# {"error":"unauthorized","reason":"this request names the server by a host name it was
#  not told is its own","remedy":"open the dashboard by localhost or by IP address, or list
#  the name in CROWKIS_MANAGEMENT_ALLOWED_HOSTS (comma-separated) and restart"}`}
      />
      <DocP>
        To serve the dashboard under a company name, list it once:{" "}
        {code("CROWKIS_MANAGEMENT_ALLOWED_HOSTS=crowkis.yourco.com")} (names only, comma-separated,
        no scheme or port, read at start-up). curl, Prometheus, the SDKs and requests that carry the
        token are not affected by the Host check.
      </DocP>
      <DocNote>
        A browser sends the header this check relies on ({code("Sec-Fetch-Site")}) only over HTTPS or
        to {code("localhost")}. A dashboard served over plain HTTP under a DNS name is not covered
        by the Host check while its port is off loopback. Serve it over HTTPS, or keep the port
        where only your own machines reach it. More on the dashboard:{" "}
        <Link href="/docs/dashboard" className="font-semibold text-crow underline underline-offset-2">
          Dashboard and metrics
        </Link>
        .
      </DocNote>

      <DocH2 id="isolation">Tenant isolation and model isolation</DocH2>
      <DocP>
        Every cached answer carries its tenant and its model. A lookup sees only answers from its
        own tenant, on every read path. It also sees only answers cached for the same model, so an
        answer from a cheap model is never served to a request for a more expensive one.
      </DocP>
      <DocCode
        title="shell"
        code={`redis-cli -p 6383 CSET "What is the speed of light in a vacuum?" \\
  "Light travels at about 299,792 kilometres per second in a vacuum." TENANT globex-docs MODEL gpt-4o-mini
# OK
redis-cli -p 6383 CGET "What is the speed of light in a vacuum?" TENANT globex-docs MODEL gpt-4o-mini
# Light travels at about 299,792 kilometres per second in a vacuum.
redis-cli -p 6383 CGET "What is the speed of light in a vacuum?" TENANT globex-docs MODEL gpt-4o
# (nil)        another model: not served
redis-cli -p 6383 CGET "What is the speed of light in a vacuum?" TENANT acme-support MODEL gpt-4o-mini
# (nil)        another tenant: not served`}
      />
      <DocP>
        A tenant name is at most 64 characters and holds no {code(":")}, {code("~")} or {code("%")}.
        The same rule applies wherever a name enters: the {code("TENANT")} argument, the HTTP API,
        gRPC and the gateway. The MCP server takes its tenant from {code("CROWKIS_TENANT")}, never
        from tool arguments, because an agent would otherwise choose its own.
      </DocP>

      <DocH2 id="write-checks">Every write is checked</DocH2>
      <DocP>
        The biggest risk for a shared cache is poisoning: one bad answer stored once and then served
        to everyone who asks something similar. Crowkis scores every {code("CSET")} before it
        stores it, and the answer must fit its question. Strict mode is the default: a write must
        score at least 0.75.
      </DocP>
      <DocCode
        title="shell"
        code={`redis-cli -p 6383 CSET "How do I reset my password?" \\
  "Bananas are an excellent source of potassium and grow in tropical climates." TENANT acme-support
# ERR CSET rejected by security pipeline (no single stage failed: the answer's overall
# score is too low, composite 0.72)`}
      />
      <DocP>
        Crowkis also refuses to share an answer to a question about the caller&apos;s own records
        (&quot;Why was my card declined?&quot;), because the next caller would get it. The reply
        tells you to send it with {code("TEMPLATE")} and {code("{slot}")} placeholders, so only the
        shape is shared. Refused writes show as security blocks on the dashboard.
      </DocP>
      <DocP>
        {code("CROWKIS_SECURITY_MODE=permissive")} lowers the bar to 0.50. Use it only while you
        assess an upgrade from a version that was silently permissive.
      </DocP>

      <DocH2 id="privacy">Privacy: personal details</DocH2>
      <DocP>
        Crowkis redacts personal details before it stores an answer, and there is no switch to turn
        this off. An answer that holds personal details its question does not name is not stored
        at all, because it would never be right to serve it to someone else:
      </DocP>
      <DocCode
        title="shell"
        code={`redis-cli -p 6383 CSET "How do I reach the support team?" \\
  "Email support@example.com and the team answers within one business day." TENANT acme-support
# NOTSTORED the answer holds personal details the question does not name, so it would never
# be served; send it with TEMPLATE and {slot} placeholders for those details to cache its shape`}
      />
      <DocP>
        In 0.5.2 the redaction reads text the way a person does: full-width and other-script digits
        and letters, cards split by {code(".")} or {code("/")} after a card cue, a spaced SSN after an
        ID cue, emails with accented letters, and names after &quot;is&quot; or &quot;was&quot;.
        Ordinary sentences such as &quot;Our customer is Acme Corp&quot; are left as written. Some
        cases are still missed: lower-case names (&quot;parcel for sunil&quot;), details woven into
        a sentence, and a few email shapes such as {code("maria@example. com")}.
      </DocP>
      <DocP>
        Plain key-value commands ({code("SET")}, {code("GET")} and the rest) are not touched: they
        store your bytes exactly as sent.
      </DocP>
      <DocCode
        title="shell"
        code={`redis-cli -p 6383 SET greeting "  Hello, World  "
# OK
redis-cli -p 6383 GET greeting
# "  Hello, World  "`}
      />

      <DocH2 id="near-miss">The near-miss guard</DocH2>
      <DocP>
        Two questions can look almost the same and need different answers. Crowkis serves a cached
        answer by meaning, but it holds back in these cases:
      </DocP>
      <DocTable
        head={["The question", "What Crowkis does"]}
        rows={[
          ["Has a different number (\"50 percent of 2,340\" against \"15 percent of 2,340\")", "Never serves the other question's answer."],
          ["Has no real content (\"What do I do?\")", "Matches only exactly."],
          ["Is mostly digits (an account number, a PIN)", "Matches only exactly."],
          ["Is in a script the bundled model cannot read (Hindi, Arabic, Russian, Chinese, Japanese)", "Matches only on exact words."],
        ]}
      />
      <DocCode
        title="shell"
        code={`redis-cli -p 6383 CSET "What is 15 percent of 2,340?" "15 percent of 2,340 is 351." TENANT globex-docs
# OK
redis-cli -p 6383 CGET "What is 15 percent of 2,340?" TENANT globex-docs
# 15 percent of 2,340 is 351.
redis-cli -p 6383 CGET "What is 50 percent of 2,340?" TENANT globex-docs
# (nil)`}
      />
      <DocP>
        Measured on 10,000 real-world lookups with the answer judge off, this change cut wrong
        answers from 39.5 to 10.0 per 1,000, for 6% fewer hits.
      </DocP>

      <DocH2 id="connections">Connections that have not authenticated</DocH2>
      <DocP>
        When a token is set, or protected mode refuses a client, a connection that has not
        authenticated yet gets tight limits. This stops anyone from using up the server&apos;s
        memory before they prove who they are.
      </DocP>
      <DocTable
        head={["Limit", "Value"]}
        rows={[
          ["Size of one frame", <span key="a">16 arguments and 8 KiB, enough for {code("HELLO 3 AUTH <user> <token> SETNAME <name>")}. Over it: {code("-ERR Protocol error")}, then closed.</span>],
          ["Time to authenticate (client on another host)", <span key="b">10 seconds, then {code("-TIMEOUT")} and closed.</span>],
          ["Per address (an IPv6 /64 counts as one)", "256 such connections."],
          ["All of them together", <span key="c">At most half of {code("CROWKIS_MAX_CONNECTIONS")}.</span>],
        ]}
      />
      <DocP>
        Loopback clients keep the small frames but not the deadline, so a person typing{" "}
        {code("AUTH")} late in a terminal is not cut off. Clients behind one NAT or load balancer
        share one address&apos;s 256 slots. Two more limits: a pub/sub subscriber that stops reading
        is dropped once 32 MiB waits for it, and the health probe port (6386) serves at most 256
        connections, 8 per address, with a 5-second header limit.
      </DocP>

      <DocH2 id="audit">Audit trail</DocH2>
      <DocP>
        Crowkis writes privileged actions to an audit log in the data directory. The log is a hash
        chain: each event carries a hash of itself and of the event before it, so altering or
        removing an event in the middle breaks every link after it. The head of each chain is also
        recorded outside the log, so a log whose end was cut off shows up too.
      </DocP>
      <DocTable
        head={["Chain", "Files", "Holds"]}
        rows={[
          ["privileged", code("crowkis-audit-*.log"), <span key="a">Changes made with the token, and the server&apos;s own actions. Kept unless you set {code("CROWKIS_AUDIT_RETENTION_DAYS")}.</span>],
          ["access", code("crowkis-audit-access-*.log"), "Reads and per-request gRPC calls. The newest four 4 MB files are kept."],
        ]}
      />
      <DocP>
        Among what is audited: {code("FLUSHDB")} and {code("FLUSHALL")};{" "}
        {code("CPII ERASE ... COMMIT")}, {code("CSAVE")} and {code("CBGSAVE")}, each recorded before
        and after it runs ({code("CBGSAVE")} also records how the save ended); and the move of 0.5.1
        answers at upgrade (counts only). Events hold ids, never a key, a token or a request body.
        An erasure records a keyed digest of the identifier, never the identifier.
      </DocP>
      <DocP>
        Crowkis fails closed here. If the disk stops taking the log, up to 4,096 events per chain
        wait in memory; past that, every write answers {code("503 audit_log_unavailable")} before
        doing anything. Erasures and saves are refused while the audit log is not reaching disk.
      </DocP>
      <DocNote>
        What the chain does not prove: someone who can rewrite both the audit files and the
        control-plane file can forge a history that verifies. The stronger control is a copy off
        the host. Export the log on a schedule ({code("/audit/export")} or{" "}
        {code("crowkis export-audit")}, both Enterprise) to storage this node cannot write to.
      </DocNote>

      <DocH2 id="disk">Data on disk</DocH2>
      <DocP>
        Crowkis creates a new data directory owner-only ({code("0700")}), so other users on the host
        cannot read it. An existing wider directory is narrowed when it is empty or already holds a
        store; any other directory is left as it is, with a warning naming the {code("chmod")} to
        run. Back up the audit files with the data directory.
      </DocP>
      <DocCode
        title="shell"
        code={`docker exec crowkis ls -ld /data
# drwx------ 2 crowkis crowkis 4096 Dec 10 07:02 /data`}
      />

      <DocH2 id="erasure">Erasure</DocH2>
      <DocP>
        {code("CPII ERASE")} removes every cached answer that holds one identifier, such as an email
        address. Without {code("COMMIT")} it only previews and changes nothing. With{" "}
        {code("COMMIT")} it erases, covers pinned answers too, and is audited.
      </DocP>
      <DocCode
        title="shell"
        code={`redis-cli -p 6383 CPII ERASE help@example.com TENANT initech-billing
# identifier_hash k7a1fe4...  removed 0  indexed_matches 1  committed 0   (preview)
redis-cli -p 6383 CPII ERASE help@example.com TENANT initech-billing COMMIT
# identifier_hash k7a1fe4...  removed 1  indexed_matches 1  committed 1
redis-cli -p 6383 CGET "Is help@example.com the right address for billing questions?" TENANT initech-billing
# (nil)`}
      />
      <DocP>
        Use {code("TENANT t")} for one tenant or {code("ALL")} for every tenant.{" "}
        {code("CPII REPORT [TENANT t]")} shows how much was scrubbed. To remove everything a tenant
        owns, call {code("DELETE /api/v1/tenants/<id>")} with the token; it also deletes the
        tenant&apos;s metrics history.
      </DocP>

      <DocH2 id="audit-2026">The November 2026 security audit</DocH2>
      <DocP>
        A full security audit of Crowkis found 33 issues. All 33 are fixed in 0.5.2, each with a
        test, and a second review of the fixes found and fixed 4 more must-fix items. An end-to-end
        check of 42 cases drives two real servers through the Python SDK. Among the fixes:
      </DocP>
      <DocTable
        head={["Area", "Fix"]}
        rows={[
          ["Isolation", "Tenant isolation tightened on every read path."],
          ["Before authentication", "Small frames, a 10-second deadline and per-address bounds, on the server and the cluster router."],
          ["Personal data", "More written forms redacted: other scripts, split cards, spaced SSNs, accented emails, names after is or was."],
          ["Audit", "Erasure and saves audited before and after; the chains are checked over exactly what is stored."],
          ["Data directory", "Created 0700."],
          ["Backup and restore", "A forced restore keeps snapshots and checks the archive before changing anything."],
          ["Installers", "Download only from crowkis.com."],
        ]}
      />
      <DocP>
        Known limits that were not changed: the probe port keeps no share of its connections for the
        orchestrator, so restrict who can reach it with a network policy. Files inside the data
        directory keep their creation modes ({code("0644")} for data, {code("0600")} for the key,
        audit and metrics files); the {code("0700")} directory is what keeps other users out.
      </DocP>

      <DocH2 id="compliance">Compliance</DocH2>
      <DocP>
        Crowkis is built to SOC 2, ISO 27001, HIPAA and GDPR controls: no raw secrets in logs or on
        disk, privileged actions audited in a tamper-evident chain, absolute tenant isolation,
        durable deletes and erasure, and writes that fail closed. It runs self-hosted, so your data
        stays on your machines. Crowkis is not certified, and the audit of your own deployment is
        still yours to run.
      </DocP>

      <DocH2 id="grpc-tls">gRPC is plaintext: put TLS in front</DocH2>
      <DocP>
        The gRPC port (6385) speaks plain h2c, with no TLS. A token sent to it crosses the network
        in the clear, and Crowkis prints a security warning about this at start-up. Terminate TLS
        in a reverse proxy or service mesh before any client reaches gRPC, the cache port or the
        dashboard from another machine.
      </DocP>

      <DocH2 id="checklist">Hardening checklist</DocH2>
      <DocTable
        head={["Check", "How"]}
        rows={[
          ["Set the token", <span key="a">{code("CROWKIS_AUTH_TOKEN=$(openssl rand -hex 32)")} in {code(".env")}, then {code("chmod 600 .env")}.</span>],
          ["Keep protected mode on", <span key="b">Leave {code("CROWKIS_PROTECTED_MODE")} unset unless every port is published on {code("127.0.0.1")}.</span>],
          ["Keep the dashboard private", <span key="c">Publish 6384 as {code("127.0.0.1:6384:6384")}, or put it behind HTTPS on a private network.</span>],
          ["Name the dashboard's host", <span key="d">{code("CROWKIS_MANAGEMENT_ALLOWED_HOSTS=crowkis.yourco.com")} when you serve it under a DNS name.</span>],
          ["Put TLS in front", "For gRPC, the cache port and the dashboard whenever they leave the machine."],
          ["Restrict the probe port", "Let only your orchestrator reach 6386."],
          ["Give each customer a tenant", <span key="e">Pass {code("TENANT")} (or {code("tenant=")} in the SDKs) on every call.</span>],
          ["Back up the data directory", <span key="f">Including the {code("crowkis-audit-*")} files.</span>],
          ["Export the audit log off the host", "Enterprise: on a schedule, to storage the node cannot write to."],
        ]}
      />

      <DocPager prev={["Configuration", "/docs/configuration"]} next={["Editions and licence", "/docs/editions"]} />
    </article>
  );
}
