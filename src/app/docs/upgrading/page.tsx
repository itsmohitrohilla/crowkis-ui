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
import { CodeTabs } from "@/components/ui/code-tabs";

export const metadata: Metadata = {
  title: "Upgrading Crowkis from 0.5.1 to 0.5.2",
  description:
    "Upgrade Crowkis from 0.5.1 to 0.5.2 step by step: back up, pull, restart on the same data, change settings, update the SDKs and check that it worked.",
  alternates: { canonical: "/docs/upgrading" },
  openGraph: {
    title: "Upgrading Crowkis from 0.5.1 to 0.5.2 | Crowkis docs",
    description:
      "Upgrade Crowkis from 0.5.1 to 0.5.2 step by step: back up, pull, restart on the same data, change settings, update the SDKs and check that it worked.",
    url: "/docs/upgrading",
    type: "article",
  },
  keywords: [
    "upgrade crowkis",
    "crowkis 0.5.2",
    "crowkis 0.5.1 to 0.5.2",
    "crowkis docker upgrade",
    "CROWKIS_AUTH_TOKEN",
    "semantic cache upgrade guide",
  ],
};

const BACKUP = `docker stop crowkis
docker run --rm -v crowkis-data:/data -v "$PWD":/backup alpine tar czf /backup/crowkis-data-before-0.5.2.tgz -C /data .
# crowkis-data-before-0.5.2.tgz is now in this folder`;

const RUN = `docker rm crowkis
docker run -d --name crowkis -p 127.0.0.1:6383:6383 -p 127.0.0.1:6384:6384 -e CROWKIS_PROTECTED_MODE=off -e CROWKIS_MANAGEMENT_BIND_HOST=0.0.0.0 -v crowkis-data:/data crowkis/crowkis:0.5.2`;

const COMPOSE = `docker compose stop
docker volume ls          # find your volume, named <folder>_crowkis-data
docker run --rm -v myapp_crowkis-data:/data -v "$PWD":/backup alpine tar czf /backup/crowkis-data-before-0.5.2.tgz -C /data .

# in docker-compose.yml, set:  image: crowkis/crowkis:0.5.2
docker compose pull
docker compose up -d`;

const STEPS = [
  { name: "Back up your data", text: "Stop the container and copy the crowkis-data volume into a file with a tar command in a helper container." },
  { name: "Pull 0.5.2", text: "Run docker pull crowkis/crowkis:0.5.2." },
  { name: "Start 0.5.2 on the same volume", text: "Remove the old container and start crowkis/crowkis:0.5.2 with the same -v crowkis-data:/data." },
  { name: "Change your settings", text: "Remove CROWKIS_ADMIN_KEY and the old user and single sign-on settings. Add CROWKIS_AUTH_TOKEN if other machines connect." },
  { name: "Update the SDKs", text: "Run pip install -U crowkis and npm install @crowkis/client@latest." },
  { name: "Check that it worked", text: "Check the version on /health, the upgrade line in the log, and a CGET of an answer you stored before." },
];

const howTo = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "Upgrade Crowkis from 0.5.1 to 0.5.2",
  description: "Back up, pull, restart on the same data, change settings, update the SDKs and check the upgrade.",
  tool: [{ "@type": "HowToTool", name: "Docker" }],
  step: STEPS.map((s, i) => ({
    "@type": "HowToStep",
    position: i + 1,
    name: s.name,
    text: s.text,
    url: `https://crowkis.com/docs/upgrading#step-${i + 1}`,
  })),
};

const link = "font-semibold text-crow underline underline-offset-2";
const list = "mt-4 list-disc space-y-2 pl-6 leading-relaxed text-ink-soft";

export default function UpgradingPage() {
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howTo) }} />
      <DocTitle
        eyebrow="Getting started"
        title="Upgrading from 0.5.1 to 0.5.2"
        lead="Keep your data volume, start 0.5.2 on it, and Crowkis moves your cached answers to the new format by itself. This page walks through it, and lists the settings and replies that changed."
      />

      <DocP>The short version, for a container started with the one-line command:</DocP>
      <DocCode
        code={`docker pull crowkis/crowkis:0.5.2
docker stop crowkis && docker rm crowkis
docker run -d --name crowkis -p 127.0.0.1:6383:6383 -p 127.0.0.1:6384:6384 -e CROWKIS_PROTECTED_MODE=off -e CROWKIS_MANAGEMENT_BIND_HOST=0.0.0.0 -v crowkis-data:/data crowkis/crowkis:0.5.2`}
      />
      <DocP>
        Your answers stay in the <code className="inline">crowkis-data</code> volume. Take a backup
        first, though: the steps below show how, and what to expect afterwards.
      </DocP>

      <DocH2 id="step-1">1. Back up your data</DocH2>
      <DocP>
        A backup lets you go back if anything surprises you. Stop Crowkis and copy its volume into a
        file. This uses a tiny helper container to read the volume (Linux or macOS terminal):
      </DocP>
      <DocCode code={BACKUP} />
      <DocP>
        The file holds everything Crowkis stores, so keep it as private as the server. The{" "}
        <Link href="/docs/docker#data" className={link}>
          Docker guide
        </Link>{" "}
        shows how to restore it.
      </DocP>

      <DocH2 id="step-2">2. Pull 0.5.2</DocH2>
      <DocCode
        code={`docker pull crowkis/crowkis:0.5.2
# docker.io/crowkis/crowkis:0.5.2`}
      />
      <DocP>
        0.5.2 is built for Intel/AMD and ARM, so it also pulls on machines where 0.5.1 failed with
        &quot;no matching manifest for linux/amd64&quot;.
      </DocP>

      <DocH2 id="step-3">3. Start 0.5.2 on the same volume</DocH2>
      <DocP>
        Remove the old container (this keeps the volume) and start the new image with the same{" "}
        <code className="inline">-v crowkis-data:/data</code>:
      </DocP>
      <DocCode code={RUN} />
      <DocP>
        If you set any of the old settings listed in{" "}
        <a href="#step-4" className={link}>
          step 4
        </a>
        , leave them out of this command. If other machines connect, use the token command from the{" "}
        <Link href="/docs/docker#reachable" className={link}>
          Docker guide
        </Link>{" "}
        instead.
      </DocP>
      <DocP>With Docker Compose, the same steps look like this:</DocP>
      <DocCode code={COMPOSE} />

      <DocH2 id="answers">What happens to your cached answers</DocH2>
      <DocP>
        0.5.2 stores answers under a new kind of key and ships a new model for comparing meaning, so
        an answer saved by 0.5.1 cannot be found as it was stored. On its first start, Crowkis moves
        them for you:
      </DocP>
      <ul className={list}>
        <li>
          Before it serves anything, it takes every 0.5.1 answer out of search, so an old answer is
          never compared with a new one.
        </li>
        <li>
          Then, in the background, it writes each answer again from the question stored with it,
          with the same tenant, model and remaining lifetime.
        </li>
        <li>
          Until an answer has been moved, a request for it is a miss. Your app calls the model as
          usual for that one request.
        </li>
        <li>
          Measured on a real 0.5.1 data folder, the move ran at about 16 answers a second. A full
          Free node of 50,000 answers takes about 50 minutes.
        </li>
        <li>
          If the server stops part-way, the move carries on where it stopped at the next start. Once
          it has finished, it does nothing.
        </li>
      </ul>
      <DocP>
        Crowkis puts every answer through the same checks as a new <code className="inline">CSET</code>.
        It deletes an answer it can never move: one with no stored question, one about an image, or
        one the 0.5.2 checks refuse (for example, an answer holding personal details its question
        does not name). An answer it cannot write right now, such as one over a Free limit, is kept
        and tried again at the next start. Pinned answers, flagged answers, tool results and
        document chunks from 0.5.1 are not moved. Agent memory is still found, but compares by
        meaning less well until it is written again.
      </DocP>
      <DocP>The log says how many answers were moved and removed:</DocP>
      <DocCode
        code={`docker logs crowkis 2>&1 | grep "cached answers moved"
# crowkis: upgrade: 3 cached answers moved to the 0.5.2 format and model ..., 0 removed ...`}
      />

      <DocH2 id="step-4">4. Change your settings</DocH2>
      <DocP>
        0.5.2 has no users, roles, API keys, single sign-on or admin key. One token,{" "}
        <code className="inline">CROWKIS_AUTH_TOKEN</code>, protects writes. The dashboard is
        read-only and needs no key.
      </DocP>
      <DocTable
        head={["Setting", "What to do"]}
        rows={[
          [<code key="a" className="inline">CROWKIS_ADMIN_KEY</code>, "Remove. 0.5.2 ignores it and warns once."],
          [
            <span key="b">
              <code className="inline">CROWKIS_ALLOW_UNAUTHENTICATED_ADMIN</code>,{" "}
              <code className="inline">CROWKIS_JWT_SECRET</code>
            </span>,
            "Remove.",
          ],
          [
            <span key="c">
              Every <code className="inline">CROWKIS_OIDC_*</code> and{" "}
              <code className="inline">CROWKIS_SAML_*</code>
            </span>,
            "Remove. Single sign-on is gone.",
          ],
          [<code key="d" className="inline">CROWKIS_API_KEY</code>, "Remove. The command-line tool reads CROWKIS_AUTH_TOKEN now."],
          [
            <span key="e">
              <code className="inline">CROWKIS_LICENSE_PLAN</code>,{" "}
              <code className="inline">CROWKIS_LICENSE_CUSTOMER</code>,{" "}
              <code className="inline">CROWKIS_LICENSE_ISSUED_AT</code>,{" "}
              <code className="inline">CROWKIS_LICENSE_EXPIRES_AT</code>
            </span>,
            "Remove. The dashboard now shows only the signed licence.",
          ],
          [
            <code key="f" className="inline">CROWKIS_AUTH_TOKEN</code>,
            "Add when other machines connect. Make it with openssl rand -hex 32 and pass it from every client that used a key before.",
          ],
          [
            <code key="g" className="inline">CROWKIS_MANAGEMENT_ALLOWED_HOSTS</code>,
            "Add if you open the dashboard under a domain name, for example crowkis.yourco.com.",
          ],
        ]}
      />
      <DocP>Other defaults that changed:</DocP>
      <ul className={list}>
        <li>
          Protected mode is on. With no token set, a client that is not on loopback gets{" "}
          <code className="inline">-DENIED</code>. In Docker every client looks remote, so either set
          a token or, with ports published on <code className="inline">127.0.0.1</code> only, set{" "}
          <code className="inline">CROWKIS_PROTECTED_MODE=off</code>.
        </li>
        <li>
          Write checks are strict by default. An answer that does not fit its question is now
          refused. <code className="inline">CROWKIS_SECURITY_MODE=permissive</code> keeps the old
          behaviour while you look into it.
        </li>
        <li>
          Health probes moved to their own port, 6386 (<code className="inline">/livez</code> and{" "}
          <code className="inline">/readyz</code>). If you use the Helm chart, take chart 0.2.1 or
          later.
        </li>
        <li>
          The Free edition holds 50,000 answers and 3 tenants (it was 250,000 answers). A node over
          the limit keeps everything, refuses new writes, and serves the newest 50,000. Nothing is
          deleted.
        </li>
        <li>
          A <code className="inline">crowkis.toml</code> with keys the server does not use now stops
          the start and names those keys. Run <code className="inline">crowkis init</code> again or
          delete the named keys.
        </li>
        <li>
          <code className="inline">crowkis mcp</code> needs a tenant: set{" "}
          <code className="inline">CROWKIS_TENANT</code> in its environment.
        </li>
      </ul>

      <DocH2 id="replies">Replies that changed</DocH2>
      <DocP>
        These change a reply your own code might depend on. Most apps that use the SDKs will not
        notice them.
      </DocP>
      <ul className={list}>
        <li>
          <code className="inline">FLUSHDB</code> and <code className="inline">FLUSHALL</code> now
          delete every key of every tenant, as in Redis. To write to disk, use{" "}
          <code className="inline">SAVE</code>.
        </li>
        <li>
          <code className="inline">CSET</code> can reply <code className="inline">+NOTSTORED &lt;reason&gt;</code>{" "}
          instead of <code className="inline">+OK</code> when it does not keep an answer.
        </li>
        <li>
          <code className="inline">SCAN</code> and <code className="inline">CSCAN</code> need a
          number cursor, starting at 0. <code className="inline">CSCAN</code> lists one tenant only.
        </li>
        <li>
          Plain <code className="inline">SET</code>, <code className="inline">HSET</code> and the
          other key-value commands store exactly the bytes you write. The meaning-based commands
          still redact personal details.
        </li>
        <li>
          A number argument that is not a number is refused, as is a misspelt option on{" "}
          <code className="inline">CGET</code>, <code className="inline">CSET</code>,{" "}
          <code className="inline">CFLAG</code> and <code className="inline">CNOTICE ADD</code>.
        </li>
        <li>
          <code className="inline">AUTH &lt;password&gt;</code> on a server with no token is an
          error, as in Redis.
        </li>
        <li>
          <code className="inline">CLIENT KILL</code>, <code className="inline">CONFIG SET</code>,{" "}
          <code className="inline">ACL SETUSER</code> and similar commands say they are not
          supported, instead of answering <code className="inline">OK</code>.
        </li>
        <li>
          <code className="inline">MULTI</code> / <code className="inline">EXEC</code> are not
          supported, so redis-py pipelines need{" "}
          <code className="inline">pipeline(transaction=False)</code>.
        </li>
        <li>
          On RESP3 connections, <code className="inline">HGETALL</code> is a map and{" "}
          <code className="inline">ZSCORE</code> a double, as in Redis 7.{" "}
          <code className="inline">DBSIZE</code> counts only the keys{" "}
          <code className="inline">KEYS *</code> shows.
        </li>
        <li>
          A connection that has not sent its token yet may send only small commands, and a client on
          another machine must authenticate within 10 seconds.
        </li>
      </ul>

      <DocH2 id="step-5">5. Update the SDKs</DocH2>
      <CodeTabs
        tabs={[
          { label: "python", copyText: "pip install -U crowkis", content: "pip install -U crowkis" },
          {
            label: "node",
            copyText: "npm install @crowkis/client@latest",
            content: "npm install @crowkis/client@latest",
          },
        ]}
      />
      <DocP>What changed in the 0.5.2 SDKs:</DocP>
      <ul className={list}>
        <li>
          <code className="inline">cset()</code> and <code className="inline">learn()</code> return the
          reason when the server does not store an answer, and nothing when it does.
        </li>
        <li>A command that timed out is not sent again, so a write is never applied twice.</li>
        <li>
          Pass the token where you passed a key before (<code className="inline">token=</code> in
          Python, <code className="inline">token:</code> in Node). A 0.5.1 SDK keeps working if you
          give it the token in place of its old key.
        </li>
      </ul>

      <DocH2 id="step-6">6. Check that it worked</DocH2>
      <DocCode
        code={`curl http://localhost:6384/health
# {"status":"ok","uptime_secs":4,"version":"0.5.2"}

docker logs crowkis 2>&1 | grep "cached answers moved"
# crowkis: upgrade: 3 cached answers moved to the 0.5.2 format and model ...

redis-cli -p 6383 CGET "Which city is the capital of France?"
# "The capital of France is Paris."   (an answer you stored with 0.5.1)

docker exec crowkis wget -qO- http://127.0.0.1:6386/readyz
# {"status":"ok"}`}
      />
      <DocP>
        Then open the dashboard at{" "}
        <a href="http://localhost:6384" className={link}>
          http://localhost:6384
        </a>
        . Its history starts at this upgrade: nothing from before is filled in.
      </DocP>
      <DocNote>
        If a lookup for an answer you know you stored misses, the move may not have reached it yet.
        Wait a little and try again, and check the log line above.
      </DocNote>

      <DocPager prev={["Running with Docker", "/docs/docker"]} next={["Commands", "/docs/commands"]} />
    </article>
  );
}
