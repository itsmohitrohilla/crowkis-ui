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
  title: "Quickstart: your first cached LLM answer in 5 minutes",
  description:
    "Run Crowkis with one Docker command, store an answer, and get it back with a question worded differently. Shown with redis-cli, Python and Node.",
  alternates: { canonical: "/docs/quickstart" },
  openGraph: {
    title: "Quickstart: your first cached LLM answer in 5 minutes | Crowkis docs",
    description:
      "Run Crowkis with one Docker command, store an answer, and get it back with a question worded differently. Shown with redis-cli, Python and Node.",
    url: "/docs/quickstart",
    type: "article",
  },
  keywords: [
    "semantic cache quickstart",
    "semantic cache for LLM",
    "cache LLM responses",
    "LLM cache docker",
    "redis compatible semantic cache",
    "cache OpenAI responses python",
    "cache LLM answers node",
  ],
};

const RUN = `docker run -d --name crowkis -p 127.0.0.1:6383:6383 -p 127.0.0.1:6384:6384 -e CROWKIS_PROTECTED_MODE=off -e CROWKIS_MANAGEMENT_BIND_HOST=0.0.0.0 -v crowkis-data:/data crowkis/crowkis:latest`;

const PY = `from crowkis import CrowkisClient

cache = CrowkisClient("localhost", 6383)

print(cache.cset("How many legs does a spider have?", "A spider has eight legs."))
# None  (None means the answer was stored)

print(cache.cget("How many legs do spiders have?"))
# b'A spider has eight legs.'

print(cache.cget("Which city is the capital of France?"))
# b'The capital of France is Paris.'  (stored earlier with redis-cli)`;

const NODE = `const { CrowkisClient } = require("@crowkis/client");

async function main() {
  const cache = new CrowkisClient({ host: "localhost", port: 6383 });

  console.log(await cache.cset("What colour is a ripe banana?", "A ripe banana is yellow."));
  // undefined  (undefined means the answer was stored)

  const answer = await cache.cget("What color are bananas when they are ripe?");
  console.log(answer ? answer.toString() : null);
  // A ripe banana is yellow.

  cache.close();
}

main();`;

const STEPS: { name: string; text: string }[] = [
  {
    name: "Install Docker",
    text: "Install Docker Desktop (Windows, macOS) or Docker Engine (Linux) from docs.docker.com/get-docker.",
  },
  { name: "Start Crowkis", text: `Run: ${RUN}` },
  {
    name: "Check that it is running",
    text: "Run redis-cli -p 6383 PING and expect PONG. Open http://localhost:6384/health and expect status ok.",
  },
  {
    name: "Store an answer and ask again in other words",
    text: 'Run redis-cli -p 6383 CSET "What is the capital of France?" "The capital of France is Paris." then redis-cli -p 6383 CGET "Which city is the capital of France?" and get the stored answer back.',
  },
  {
    name: "Do the same from Python or Node",
    text: "Run pip install crowkis or npm install @crowkis/client, then call cset and cget on a CrowkisClient connected to localhost:6383.",
  },
  {
    name: "See the hit on the dashboard",
    text: "Open http://localhost:6384. The Overview counts requests and cache hits.",
  },
];

const howTo = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "Run Crowkis and get your first cached LLM answer",
  description:
    "Start the Crowkis Docker image, store an answer, and get it back with a question worded differently.",
  totalTime: "PT5M",
  tool: [{ "@type": "HowToTool", name: "Docker" }],
  step: STEPS.map((s, i) => ({
    "@type": "HowToStep",
    position: i + 1,
    name: s.name,
    text: s.text,
    url: `https://crowkis.com/docs/quickstart#step-${i + 1}`,
  })),
};

const link = "font-semibold text-crow underline underline-offset-2";

export default function QuickstartPage() {
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howTo) }} />
      <DocTitle
        eyebrow="Getting started"
        title="Quickstart"
        lead="In about five minutes you will start Crowkis, save one answer, and get it back with a question worded differently. All you need is Docker."
      />

      <DocP>
        A cache keeps the answer to a question you were already asked, so you do not have to work
        it out again. Crowkis does this for answers from an AI model, and it matches questions by
        meaning, not by exact words. Here is the whole idea in two commands:
      </DocP>
      <DocCode
        code={`redis-cli -p 6383 CSET "What is the capital of France?" "The capital of France is Paris."
redis-cli -p 6383 CGET "Which city is the capital of France?"
# "The capital of France is Paris."`}
      />
      <DocP>
        The second question uses different words, and Crowkis still returns the stored answer. In
        your app, that is one model call you do not pay for. The steps below get you there.
      </DocP>

      <DocH2 id="step-1">1. Install Docker</DocH2>
      <DocP>
        Crowkis runs as one Docker image. Get Docker Desktop for Windows or macOS, or Docker Engine
        for Linux, from{" "}
        <a href="https://docs.docker.com/get-docker/" className={link}>
          the Docker install page
        </a>
        . Then check that it works:
      </DocP>
      <DocCode
        code={`docker --version
# Docker version 29.5.3, build d1c06ef   (your numbers will differ)`}
      />

      <DocH2 id="step-2">2. Start Crowkis</DocH2>
      <DocP>
        Copy this one line. It is the same in a Linux or macOS terminal, PowerShell, and the Windows
        command prompt:
      </DocP>
      <DocCode code={RUN} />
      <DocP>
        The first time, Docker downloads the image. Then it prints a long id, such as{" "}
        <code className="inline">a17edb193bfa...</code>, which means the container started. What
        each part does:
      </DocP>
      <DocTable
        head={["Part", "What it does"]}
        rows={[
          [<code key="a" className="inline">--name crowkis</code>, "Names the container crowkis, so later commands can find it."],
          [<code key="b" className="inline">-p 127.0.0.1:6383:6383</code>, "The cache port. Your app and redis-cli connect here."],
          [<code key="c" className="inline">-p 127.0.0.1:6384:6384</code>, "The dashboard, a read-only web page with live numbers."],
          [
            <code key="d" className="inline">CROWKIS_PROTECTED_MODE=off</code>,
            "Lets clients connect without a token. Safe here because both ports are open on this machine only (127.0.0.1).",
          ],
          [<code key="e" className="inline">CROWKIS_MANAGEMENT_BIND_HOST=0.0.0.0</code>, "Lets the dashboard answer through the published port."],
          [
            <code key="f" className="inline">-v crowkis-data:/data</code>,
            "Keeps your cached answers in a Docker volume named crowkis-data, so they survive restarts.",
          ],
        ]}
      />
      <DocNote>
        Give Docker at least 1 GB of memory for Crowkis. The two models inside the image (one
        compares meaning, one checks that an answer fits its question) use about half of that before
        any data. To let other machines connect, see{" "}
        <Link href="/docs/docker#reachable" className={link}>
          running Crowkis for other machines
        </Link>
        .
      </DocNote>

      <DocH2 id="step-3">3. Check that it is running</DocH2>
      <DocP>
        Crowkis speaks the same wire protocol as Redis, so any Redis client can talk to it. If you
        have <code className="inline">redis-cli</code>, send a PING:
      </DocP>
      <DocCode
        code={`redis-cli -p 6383 PING
# PONG`}
      />
      <DocP>
        No <code className="inline">redis-cli</code>? The image has its own client. Run the same
        command inside the container (it may print a line or two of start-up messages first):
      </DocP>
      <DocCode
        code={`docker exec crowkis crowkis cli PING
# PONG`}
      />
      <DocP>Then check the dashboard side:</DocP>
      <DocCode
        code={`curl http://localhost:6384/health
# {"status":"ok","uptime_secs":5,"version":"0.5.2"}`}
      />
      <DocNote>
        The health probes <code className="inline">/livez</code> and{" "}
        <code className="inline">/readyz</code> live on port 6386, which this one-line command does
        not publish. You do not need them on your own machine. The{" "}
        <Link href="/docs/docker#health" className={link}>
          health check section of the Docker guide
        </Link>{" "}
        shows how to use them.
      </DocNote>

      <DocH2 id="step-4">4. Store an answer, then ask in other words</DocH2>
      <DocP>
        <code className="inline">CSET</code> stores a question with its answer.{" "}
        <code className="inline">CGET</code> looks up a question and returns the stored answer when
        the meaning matches:
      </DocP>
      <DocCode
        code={`redis-cli -p 6383 CSET "What is the capital of France?" "The capital of France is Paris."
# OK

redis-cli -p 6383 CGET "Which city is the capital of France?"
# "The capital of France is Paris."

redis-cli -p 6383 CGET "What is the boiling point of water at sea level?"
# (nil)`}
      />
      <DocP>
        The first <code className="inline">CGET</code> is a hit: different words, same meaning. The
        second is a miss, shown as <code className="inline">(nil)</code>, because nothing stored
        answers it. On a miss, your app calls the model and stores the new answer with{" "}
        <code className="inline">CSET</code>, so the next person who asks gets it from the cache.
      </DocP>
      <DocNote>
        Crowkis checks every answer before it stores it. It refuses an answer that does not fit its
        question, and one that holds personal details its question does not name. Use real question
        and answer pairs when you try it.
      </DocNote>

      <DocH2 id="step-5">5. Do the same from Python or Node</DocH2>
      <DocP>Install the SDK for your language:</DocP>
      <CodeTabs
        tabs={[
          { label: "python", copyText: "pip install crowkis", content: "pip install crowkis" },
          { label: "node", copyText: "npm install @crowkis/client", content: "npm install @crowkis/client" },
        ]}
      />
      <DocP>
        Then store one answer and read it back with a question worded differently. The Python
        example also finds the France answer you stored with redis-cli, because both use the same
        default tenant. (A tenant is one customer or app whose cached answers are kept apart from
        everyone else&apos;s.)
      </DocP>
      <CodeTabs
        tabs={[
          { label: "python", copyText: PY, content: PY },
          { label: "node", copyText: NODE, content: NODE },
        ]}
      />
      <DocP>
        <code className="inline">cset</code> returns nothing when it stored the answer, or the reason
        when the server did not store it. <code className="inline">cget</code> returns the stored
        answer (bytes in Python, a Buffer in Node), or <code className="inline">None</code> /{" "}
        <code className="inline">null</code> on a miss.
      </DocP>

      <DocH2 id="step-6">6. See the hit on the dashboard</DocH2>
      <DocP>
        Open{" "}
        <a href="http://localhost:6384" className={link}>
          http://localhost:6384
        </a>{" "}
        in your browser. The dashboard is read-only and needs no key. The Overview counts your
        requests and cache hits, and the Activity view lists each lookup. The lookups you just made
        show as hits of type <em>vector</em>, which means Crowkis matched them by meaning.
      </DocP>

      <DocH2 id="stop">Stop and start again</DocH2>
      <DocCode
        code={`docker stop crowkis    # stops the container, keeps your data
docker start crowkis   # starts it again with the same answers`}
      />
      <DocP>
        Your answers live in the <code className="inline">crowkis-data</code> volume, so a restart
        keeps them.
      </DocP>

      <DocH2 id="next">What to read next</DocH2>
      <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-ink-soft">
        <li>
          <Link href="/docs/docker" className={link}>
            Running Crowkis with Docker
          </Link>
          : ports, the token, Compose, Kubernetes, backups and fixes for common problems.
        </li>
        <li>
          <Link href="/docs/sdk-python" className={link}>
            The Python SDK
          </Link>{" "}
          and{" "}
          <Link href="/docs/sdk-node" className={link}>
            the Node SDK
          </Link>
          : wrap your model call so a miss calls the model and a hit does not.
        </li>
        <li>
          <Link href="/docs/commands" className={link}>
            The command reference
          </Link>
          : every Crowkis command and its options.
        </li>
        <li>
          <Link href="/docs/upgrading" className={link}>
            Upgrading from 0.5.1
          </Link>
          , if you already run an older version.
        </li>
      </ul>

      <DocPager next={["Running with Docker", "/docs/docker"]} />
    </article>
  );
}
