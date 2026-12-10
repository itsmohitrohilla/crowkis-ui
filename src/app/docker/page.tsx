import { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/layout/site-shell";
import { Reveal } from "@/components/ui/motion";
import { CodeTabs, CommandCard, CopyButton } from "@/components/ui/code-tabs";
import { TiltCard } from "@/components/ui/tilt-card";
import { WaysSelector, type Way } from "@/components/marketing/ways-selector";
import { InstallPicker, type Install } from "@/components/marketing/install-picker";

export const metadata: Metadata = {
  title: "Usage, Get Crowkis running",
  description:
    "Run Crowkis 0.5.2 from the official Docker image, built for Intel/AMD and ARM, and reach it from Python, Node or the CLI. Free Community edition, no key needed.",
  alternates: { canonical: "/docker" },
};

const DOCKER_HUB = "https://hub.docker.com/r/crowkis/crowkis";

const ENV_VARS: [string, string, string][] = [
  ["CROWKIS_AUTH_TOKEN", "unset", "The one secret. The cache port, gRPC, the LLM gateway and every management write need it. Unset, every HTTP write is refused."],
  ["CROWKIS_PROTECTED_MODE", "on", "off accepts clients without a token. Only for ports published on 127.0.0.1."],
  ["CROWKIS_MANAGEMENT_BIND_HOST", "127.0.0.1", "0.0.0.0 makes the dashboard reachable through -p. Without it, port 6384 answers only inside the container."],
  ["CROWKIS_MANAGEMENT_ALLOWED_HOSTS", "unset", "Names the dashboard is served under, such as crowkis.yourco.com. Names only, comma-separated."],
  ["CROWKIS_EMBED_MODEL", "bundled", "Use your own ONNX embedding model instead of the bundled one."],
];

const HARDENING: [string, string][] = [
  ["read_only: true", "The container filesystem is immutable. Data lives on the mounted volume; /tmp is tmpfs."],
  ["cap_drop: ALL", "Every Linux capability dropped. The process needs none of them."],
  ["no-new-privileges", "Even a compromised process can't gain privileges it didn't start with."],
  ["Non-root user", "Built into the image, not something you have to remember to configure."],
  ["pids_limit: 512", "Fork bombs hit a wall."],
  ["Localhost-only ports", "Published to 127.0.0.1 by default. Going public is an explicit choice."],
  ["HEALTHCHECK built in", "The image probes /livez on port 6386 every 10 seconds, so docker ps shows (healthy) once it is up."],
  ["Binary only, no source", "One stripped Rust binary and its two bundled models on a slim Debian base, running as user 999."],
];

const PORTS: [string, string, string, string][] = [
  ["6383", "RESP3", "The cache. Any Redis client, crowkis cli or the Crowkis SDKs.", "#d62221"],
  ["6384", "HTTP", "Dashboard + management API. Read-only without the token; loopback inside the container unless CROWKIS_MANAGEMENT_BIND_HOST=0.0.0.0.", "#f59e0b"],
  ["6385", "gRPC", "Plain h2c. Put TLS in front of it before other machines reach it.", "#14b8a6"],
  ["6386", "Probes", "Health probes /livez and /readyz, for Docker, Kubernetes and monitoring.", "#5FA04E"],
];

const RUN_CMD = `docker run -d --name crowkis \\
  -p 127.0.0.1:6383:6383 \\
  -p 127.0.0.1:6384:6384 \\
  -e CROWKIS_PROTECTED_MODE=off \\
  -e CROWKIS_MANAGEMENT_BIND_HOST=0.0.0.0 \\
  -v crowkis-data:/data \\
  crowkis/crowkis:latest`;

const COMPOSE_SNIPPET = `services:
  crowkis:
    image: crowkis/crowkis:0.5.2
    container_name: crowkis
    restart: unless-stopped
    ports:
      - "127.0.0.1:6383:6383"   # cache
      - "127.0.0.1:6384:6384"   # dashboard + management API
    environment:
      CROWKIS_AUTH_TOKEN: \${CROWKIS_AUTH_TOKEN:?set CROWKIS_AUTH_TOKEN in .env}
      CROWKIS_MANAGEMENT_BIND_HOST: "0.0.0.0"
    volumes:
      - crowkis-data:/data
    mem_limit: 2g
    read_only: true
    tmpfs:
      - /tmp:rw,noexec,nosuid,size=64m
    cap_drop:
      - ALL
    security_opt:
      - no-new-privileges:true
    pids_limit: 512
    stop_grace_period: 30s

volumes:
  crowkis-data:`;

/* the hero "quickstart" terminal */
function QuickstartTerminal() {
  return (
    <div className="code-panel shadow-block">
      <div className="code-chrome justify-between">
        <span className="flex items-center gap-2">
          <i className="h-2.5 w-2.5 rounded-full bg-crow" />
          <i className="h-2.5 w-2.5 rounded-full bg-stone-600" />
          <i className="h-2.5 w-2.5 rounded-full bg-stone-600" />
          <span className="ml-2">quickstart</span>
        </span>
        <CopyButton text={`docker pull crowkis/crowkis:latest\n${RUN_CMD}`} />
      </div>
      <pre className="!leading-[1.9]">
        <code>
          <span className="tok-dim">$ </span>
          <span className="tok-cmd">docker pull crowkis/crowkis:latest</span>
          {"\n"}
          <span className="tok-ok">✓ pulled</span>
          <span className="tok-dim"> · 0.5.2 · linux/amd64 · linux/arm64</span>
          {"\n\n"}
          <span className="tok-dim">$ </span>
          <span className="tok-cmd">docker run -d --name crowkis \</span>
          {"\n    "}
          <span className="tok-cmd">-p 127.0.0.1:6383:6383 -p 127.0.0.1:6384:6384 \</span>
          {"\n    "}
          <span className="tok-cmd">-e CROWKIS_PROTECTED_MODE=off -e CROWKIS_MANAGEMENT_BIND_HOST=0.0.0.0 \</span>
          {"\n    "}
          <span className="tok-cmd">-v crowkis-data:/data crowkis/crowkis:latest</span>
          {"\n"}
          <span className="tok-ok">✓ crowkis up</span>
          <span className="tok-dim"> · cache :6383 · dashboard :6384</span>
          {"\n\n"}
          <span className="tok-dim">$ </span>
          <span className="tok-cmd">curl 127.0.0.1:6384/health</span>
          {"\n"}
          <span className="tok-str">{`{"status":"ok","uptime_secs":25,"version":"0.5.2"}`}</span>
          {"\n"}
          <span className="tok-key">▮</span>
        </code>
      </pre>
    </div>
  );
}

function StepCard({
  n,
  title,
  children,
}: {
  n: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <TiltCard className="flex h-full flex-col p-6" max={5}>
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-ink bg-crow font-mono text-base font-bold text-stone-50 shadow-block-sm">
          {n}
        </span>
        <h3 className="font-display text-lg font-bold sm:text-xl">{title}</h3>
      </div>
      <div className="mt-4 flex-1 space-y-3">{children}</div>
    </TiltCard>
  );
}

/* ----------------------- ways to use + icons ----------------------- */

function DockerMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="#fff" aria-hidden>
      <rect x="3" y="10.5" width="3" height="3" /><rect x="7" y="10.5" width="3" height="3" />
      <rect x="11" y="10.5" width="3" height="3" /><rect x="7" y="6.5" width="3" height="3" />
      <rect x="11" y="6.5" width="3" height="3" />
      <path d="M2 14.5h18c0 3-2.4 4.8-6 4.8H7.2C4 19.3 2 17.4 2 14.5z" />
    </svg>
  );
}
function PythonMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="#fff" aria-hidden>
      <rect x="5" y="3.5" width="9" height="9" rx="2.6" />
      <rect x="10" y="11.5" width="9" height="9" rx="2.6" opacity="0.8" />
    </svg>
  );
}
function NodeMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="#fff" aria-hidden>
      <path d="M12 2.4l8.7 5v9.2L12 21.6 3.3 16.6V7.4z" />
    </svg>
  );
}
function CliMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
      <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" fill="#fff" />
      <path d="M6.5 9.5l3 2.5-3 2.5" fill="none" stroke="#16130e" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="11.5" y="13.2" width="5.5" height="1.8" rx="0.9" fill="#16130e" />
    </svg>
  );
}

const WAYS: Way[] = [
  {
    name: "Docker",
    tint: "#2496ED",
    mark: <DockerMark />,
    cmd: "docker pull crowkis/crowkis",
    blurb: "The whole engine in one hardened image, the way to run it in production.",
    href: "#run",
    cta: "Run with Docker",
  },
  {
    name: "Python",
    tint: "#3776AB",
    mark: <PythonMark />,
    cmd: "pip install crowkis",
    blurb: "Drop-in SDK: sync + async, get_or_compute, streaming. Cache LLM calls in three lines.",
    href: "/docs/sdk-python",
    cta: "Python guide",
  },
  {
    name: "Node.js",
    tint: "#5FA04E",
    mark: <NodeMark />,
    cmd: "npm install @crowkis/client",
    blurb: "Typed client with retry/backoff for TS and JS.",
    href: "/docs/sdk-node",
    cta: "Node guide",
  },
  {
    name: "CLI",
    tint: "#16130e",
    mark: <CliMark />,
    cmd: "crowkis cli",
    blurb: "The command line, talk to any instance, script it, pipe it. Ships in the binary.",
    href: "/docs/commands",
    cta: "Command reference",
  },
];

function AppleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" fill="#fff" aria-hidden>
      <path d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9-.7 0-1.8-.8-3-.8-1.5 0-2.9.9-3.7 2.3-1.6 2.7-.4 6.7 1.1 8.9.7 1.1 1.6 2.3 2.8 2.2 1.1 0 1.5-.7 2.9-.7 1.3 0 1.7.7 2.9.7 1.2 0 2-1.1 2.7-2.1.8-1.2 1.2-2.4 1.2-2.5-.1 0-2.3-.9-2.3-3.7zM14.2 5.8c.6-.8 1-1.8.9-2.9-.9 0-2 .6-2.6 1.3-.6.7-1.1 1.7-.9 2.8 1 0 2-.5 2.6-1.2z" />
    </svg>
  );
}
function WindowsMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" fill="#fff" aria-hidden>
      <rect x="3" y="3" width="8.2" height="8.2" /><rect x="12.8" y="3" width="8.2" height="8.2" />
      <rect x="3" y="12.8" width="8.2" height="8.2" /><rect x="12.8" y="12.8" width="8.2" height="8.2" />
    </svg>
  );
}
function LinuxMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden>
      <ellipse cx="12" cy="13" rx="6.4" ry="7.6" fill="#fff" />
      <ellipse cx="12" cy="15" rx="3.6" ry="4.8" fill="#f7d04a" />
      <circle cx="9.8" cy="9.5" r="1.5" fill="#16130e" />
      <circle cx="14.2" cy="9.5" r="1.5" fill="#16130e" />
      <path d="M10.4 11.6l1.6 1.2 1.6-1.2-1.6-1z" fill="#f59e0b" />
      <ellipse cx="9" cy="20.5" rx="2" ry="1.1" fill="#f59e0b" />
      <ellipse cx="15" cy="20.5" rx="2" ry="1.1" fill="#f59e0b" />
    </svg>
  );
}

const DOCKER_RUN = "docker run -d --name crowkis -p 127.0.0.1:6383:6383 -p 127.0.0.1:6384:6384 -e CROWKIS_PROTECTED_MODE=off -e CROWKIS_MANAGEMENT_BIND_HOST=0.0.0.0 -v crowkis-data:/data crowkis/crowkis:latest";

const INSTALLS: Install[] = [
  {
    os: "macOS",
    method: "Docker Desktop",
    tint: "#16130e",
    mark: <AppleMark />,
    hint: "Homebrew install coming later",
    steps: [{ cmd: DOCKER_RUN, note: "in Terminal, with Docker Desktop running" }],
  },
  {
    os: "Linux",
    method: "Docker Engine",
    tint: "#26282c",
    mark: <LinuxMark />,
    hint: "native install coming later",
    steps: [{ cmd: DOCKER_RUN }],
  },
  {
    os: "Windows",
    method: "Docker Desktop",
    tint: "#0078D6",
    mark: <WindowsMark />,
    hint: "native install coming later",
    steps: [{ cmd: DOCKER_RUN, note: "in PowerShell, with Docker Desktop running" }],
  },
  {
    os: "Docker",
    method: "Any system",
    tint: "#2496ED",
    mark: <DockerMark />,
    hint: "works today · no setup",
    steps: [{ cmd: DOCKER_RUN }],
  },
];

export default function DockerPage() {
  return (
    <SiteShell>
      {/* hero */}
      <section className="border-b-2 border-ink bg-paper-deep paper-grid">
        <div className="section grid items-center gap-10 py-14 lg:grid-cols-[1fr_1.1fr] md:py-20">
          <Reveal>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={DOCKER_HUB}
                target="_blank"
                rel="noreferrer"
                className="rounded-md border-2 border-ink bg-paper-card px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider transition hover:bg-ink hover:text-paper"
              >
                Official image ↗
              </a>
              <span className="rounded-md border border-ink-line bg-paper-card px-2.5 py-1 font-mono text-[11px] text-ink-soft">
                amd64 · arm64
              </span>
              <span className="rounded-md border-2 border-ink bg-crow px-2.5 py-1 font-mono text-[11px] font-bold text-stone-50">
                free · no license
              </span>
            </div>
            <h1 className="responsive-title mt-6">
              One image.
              <br />
              Free to run.
              <br />
              <span className="relative inline-block">
                Hardened.
                <span className="absolute -bottom-1 left-0 h-2 w-full bg-crow" aria-hidden />
              </span>
            </h1>
            <p className="responsive-subtitle mt-5 max-w-md">
              A single hardened Docker image for Intel/AMD and ARM. Pull it, run it, and the free
              Community edition is live with no key: up to 3 tenants and 50,000 cached answers.
              Enterprise is a separate licensed image.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a href="#ways" className="btn-primary">
                Ways to use it
              </a>
              <a href="#download" className="btn-secondary">
                Install Crowkis
              </a>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <QuickstartTerminal />
          </Reveal>
        </div>
      </section>

      {/* ports */}
      <section className="section py-12 md:py-16">
        <p className="eyebrow">Four ports, four surfaces</p>
        <div className="mt-5 grid items-stretch gap-4 md:grid-cols-2 lg:grid-cols-4">
          {PORTS.map(([port, proto, desc, color]) => (
            <TiltCard key={port} className="h-full p-5" max={6}>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm" style={{ background: color }} aria-hidden />
                <p className="font-mono text-2xl font-bold">
                  :{port}
                  <span className="ml-2 text-sm font-medium text-crow">{proto}</span>
                </p>
              </div>
              <p className="mt-2 text-sm text-ink-soft">{desc}</p>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* ways to use */}
      <section id="ways" className="section scroll-mt-24 py-14 md:py-20">
        <Reveal>
          <div className="max-w-2xl">
            <p className="eyebrow">Four ways in</p>
            <h2 className="responsive-title mt-3">Make Crowkis part of your stack.</h2>
            <p className="responsive-subtitle mt-4">
              Run the engine with Docker, or reach it from your code with the SDKs and CLI. Pick the
              one that fits, they all talk to the same cache.
            </p>
          </div>
        </Reveal>
        <div className="mt-10">
          <WaysSelector ways={WAYS} />
        </div>
      </section>

      {/* install */}
      <section id="download" className="scroll-mt-24 border-y-2 border-ink bg-paper-deep py-14 md:py-20">
        <div className="section">
          <Reveal>
            <div className="max-w-2xl">
              <p className="eyebrow">One command, any platform</p>
              <h2 className="responsive-title mt-3">Install Crowkis.</h2>
              <p className="responsive-subtitle mt-4">
                Today Crowkis installs as one Docker image on macOS, Linux and Windows. Homebrew and
                other native installers come later. Same engine either way.
              </p>
            </div>
          </Reveal>
          <div className="mt-10">
            <InstallPicker installs={INSTALLS} />
          </div>
          <p className="mt-6 font-mono text-xs text-ink-faint">
            Latest stable · macOS · Linux · Windows · Docker.
          </p>
        </div>
      </section>

      {/* run + compose tabs */}
      <section id="run" className="section scroll-mt-24 pt-14 md:pt-20">
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_1.2fr]">
          <Reveal>
            <p className="eyebrow">Step 1 · run it</p>
            <h2 className="responsive-title mt-3">Pick run or compose.</h2>
            <p className="responsive-subtitle mt-4">
              One <code className="inline">docker run</code> for a quick spin, or the hardened
              compose file for the real thing. Ports publish to localhost only, going public is an
              explicit choice, never a default you discover. The compose file reads its token from a{" "}
              <code className="inline">.env</code> file next to it; the{" "}
              <Link href="/docs/docker#compose" className="font-semibold text-crow underline underline-offset-2">
                Docker guide
              </Link>{" "}
              shows how to make one.
            </p>
            <div className="mt-5">
              <CommandCard command="docker pull crowkis/crowkis:latest" note="Docker Hub · tags 0.5.2, 0.5, latest · Intel/AMD and ARM" />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <CodeTabs
              tabs={[
                {
                  label: "docker run",
                  copyText: RUN_CMD,
                  content: <code className="tok-cmd">{RUN_CMD}</code>,
                },
                {
                  label: "docker-compose.yml",
                  copyText: COMPOSE_SNIPPET,
                  content: <code className="tok-cmd">{COMPOSE_SNIPPET}</code>,
                },
              ]}
            />
          </Reveal>
        </div>
      </section>

      {/* remaining steps */}
      <section className="section py-12 md:py-16">
        <div className="grid gap-5 md:grid-cols-3">
          <StepCard n="2" title="Verify it's healthy">
            <p className="text-sm leading-relaxed text-ink-soft">
              Ask the container itself. The health endpoint reports its status and version.
            </p>
            <CommandCard command="curl 127.0.0.1:6384/health" note='expect "status":"ok" and "version":"0.5.2"' />
          </StepCard>
          <StepCard n="3" title="Prove the auth boundary">
            <p className="text-sm leading-relaxed text-ink-soft">
              Don&apos;t trust it, test it. The dashboard and read APIs are open on port 6384, so
              keep it private. Every management write needs the token.
            </p>
            <CommandCard
              command={`curl -i -X POST 127.0.0.1:6384/api/v1/invalidate -H 'content-type: application/json' -d '{}'`}
              note="401 Unauthorized without CROWKIS_AUTH_TOKEN"
            />
          </StepCard>
          <StepCard n="4" title="Talk to it">
            <p className="text-sm leading-relaxed text-ink-soft">
              The binary ships the REPL, or point any Redis client at 6383 and watch the dashboard.
            </p>
            <CommandCard command="docker exec -it crowkis crowkis cli" note="built-in REPL" />
          </StepCard>
        </div>
      </section>

      {/* hardening */}
      <section className="border-y-2 border-ink bg-roost py-16 text-stone-200 md:py-20">
        <div className="section">
          <Reveal>
            <p className="eyebrow">Hardened by default</p>
            <h2 className="responsive-title mt-4 max-w-2xl !text-stone-50">
              The compose file is the security checklist.
            </h2>
            <p className="mt-4 max-w-2xl text-stone-400">
              Everything below is the stock deployment shape. You harden it by not editing it.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-roost-line bg-roost-line sm:grid-cols-2 lg:grid-cols-4">
            {HARDENING.map(([what, why]) => (
              <div key={what} className="h-full bg-roost-card p-5">
                <p className="flex items-start gap-2 font-mono text-[13px] font-semibold text-[#ff8a87]">
                  <span className="text-stone-400">✓</span>
                  {what}
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-stone-400">{why}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* env reference */}
      <section className="section py-16 md:py-20">
        <Reveal>
          <p className="eyebrow">Environment reference</p>
          <h2 className="responsive-title mt-4">The knobs that matter.</h2>
          <p className="responsive-subtitle mt-4 max-w-2xl">
            None are required, the image boots with sensible defaults. Full reference in the{" "}
            <Link href="/docs/configuration" className="font-semibold text-crow underline underline-offset-2">
              configuration docs
            </Link>
            .
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="card-block mt-8 overflow-hidden !p-0">
            <div className="table-scroll">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-ink bg-paper-deep font-display">
                    <th className="px-5 py-3.5 font-bold">Variable</th>
                    <th className="px-5 py-3.5 font-bold">Default</th>
                    <th className="px-5 py-3.5 font-bold">What it does</th>
                  </tr>
                </thead>
                <tbody>
                  {ENV_VARS.map(([name, def, desc]) => (
                    <tr key={name} className="border-b border-ink-line align-top last:border-0">
                      <td className="px-5 py-3 font-mono text-xs font-semibold">{name}</td>
                      <td className="px-5 py-3 font-mono text-xs text-ink-faint">{def}</td>
                      <td className="px-5 py-3 text-ink-soft">{desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.15}>
          <div className="card-quiet mt-6 border-l-4 !border-l-crow p-5">
            <p className="text-sm text-ink-soft">
              <span className="font-semibold text-ink">Local experiments only:</span>{" "}
              <code className="inline">CROWKIS_PROTECTED_MODE=off</code> lets clients in without a
              token. Use it only when the ports are published on 127.0.0.1, never on a port other
              machines can reach.
            </p>
          </div>
        </Reveal>
      </section>

      {/* day-2 + next */}
      <section className="section pb-16 md:pb-24">
        <div className="grid gap-8 md:grid-cols-2">
          <Reveal>
            <h2 className="font-display text-2xl font-bold">Day-2 commands</h2>
            <div className="mt-5 space-y-3">
              <CommandCard
                command="docker compose pull && docker compose up -d"
                note="after you change the image tag: upgrade in place, your data stays in the volume · from 0.5.1, read /docs/upgrading first"
              />
              <CommandCard command="docker compose down" note="stop, keep data" />
              <CommandCard command="docker compose down -v" note="stop and remove the data volume" />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="font-display text-2xl font-bold">Where to next</h2>
            <div className="mt-5 grid gap-3">
              {[
                ["Quickstart", "First commands against a running instance.", "/docs/quickstart"],
                ["Docker guide", "Tokens, Compose, backups, memory, health checks and Kubernetes.", "/docs/docker"],
                ["Enterprise", "Community is free. Enterprise is a separate licensed image: talk to us.", "/enterprise"],
              ].map(([title, desc, href]) => (
                <Link key={href} href={href} className="card-quiet group p-5 transition-colors hover:border-ink">
                  <p className="font-display font-bold">
                    {title}{" "}
                    <span className="text-crow transition-transform group-hover:translate-x-0.5">→</span>
                  </p>
                  <p className="mt-1 text-sm text-ink-soft">{desc}</p>
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
    </SiteShell>
  );
}
