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
  title: "Run Crowkis with Docker, Compose and Kubernetes",
  description:
    "Everything about running the Crowkis image: tags, ports, the auth token, Docker Compose, data and backups, memory, health checks, Kubernetes and common fixes.",
  alternates: { canonical: "/docs/docker" },
  openGraph: {
    title: "Run Crowkis with Docker, Compose and Kubernetes | Crowkis docs",
    description:
      "Everything about running the Crowkis image: tags, ports, the auth token, Docker Compose, data and backups, memory, health checks, Kubernetes and common fixes.",
    url: "/docs/docker",
    type: "article",
  },
  keywords: [
    "crowkis docker",
    "semantic cache docker compose",
    "self-hosted LLM cache",
    "LLM cache kubernetes",
    "redis compatible cache docker",
    "crowkis auth token",
    "docker no matching manifest for linux/amd64",
  ],
};

const RUN_LOCAL = `docker run -d --name crowkis -p 127.0.0.1:6383:6383 -p 127.0.0.1:6384:6384 -e CROWKIS_PROTECTED_MODE=off -e CROWKIS_MANAGEMENT_BIND_HOST=0.0.0.0 -v crowkis-data:/data crowkis/crowkis:latest`;

const RUN_REMOTE = `docker run -d --name crowkis -p 6383:6383 -p 127.0.0.1:6384:6384 -e CROWKIS_AUTH_TOKEN -e CROWKIS_MANAGEMENT_BIND_HOST=0.0.0.0 -v crowkis-data:/data crowkis/crowkis:latest`;

const PY_TOKEN = `import os
from crowkis import CrowkisClient

cache = CrowkisClient("crowkis.internal", 6383, token=os.environ["CROWKIS_AUTH_TOKEN"])
print(cache.cget("Which city is the capital of France?"))
# b'The capital of France is Paris.'`;

const NODE_TOKEN = `const { CrowkisClient } = require("@crowkis/client");

async function main() {
  const cache = new CrowkisClient({
    host: "crowkis.internal",
    port: 6383,
    token: process.env.CROWKIS_AUTH_TOKEN,
  });
  const answer = await cache.cget("Which city is the capital of France?");
  console.log(answer ? answer.toString() : null);
  // The capital of France is Paris.
  cache.close();
}

main();`;

const CLI_TOKEN = `# Either send AUTH as the first command in an interactive session:
redis-cli -h crowkis.internal -p 6383
# > AUTH <your token>
# OK

# or put the token in REDISCLI_AUTH, which keeps it out of your shell history:
export REDISCLI_AUTH=$CROWKIS_AUTH_TOKEN
redis-cli -h crowkis.internal -p 6383 CGET "Which city is the capital of France?"
# "The capital of France is Paris."`;

const COMPOSE = `services:
  crowkis:
    image: crowkis/crowkis:0.5.2
    container_name: crowkis
    restart: unless-stopped
    ports:
      - "127.0.0.1:6383:6383"
      - "127.0.0.1:6384:6384"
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
    stop_grace_period: 30s

volumes:
  crowkis-data:`;

const K8S = `apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: crowkis-data
spec:
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 10Gi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: crowkis
spec:
  replicas: 1
  strategy:
    type: Recreate
  selector:
    matchLabels:
      app: crowkis
  template:
    metadata:
      labels:
        app: crowkis
    spec:
      enableServiceLinks: false
      securityContext:
        runAsNonRoot: true
        fsGroup: 999
      containers:
        - name: crowkis
          image: crowkis/crowkis:0.5.2
          ports:
            - { name: resp, containerPort: 6383 }
            - { name: grpc, containerPort: 6385 }
            - { name: probe, containerPort: 6386 }
          env:
            - name: CROWKIS_AUTH_TOKEN
              valueFrom:
                secretKeyRef:
                  name: crowkis-auth
                  key: CROWKIS_AUTH_TOKEN
          securityContext:
            runAsUser: 999
            runAsGroup: 999
            readOnlyRootFilesystem: true
            allowPrivilegeEscalation: false
            capabilities:
              drop: ["ALL"]
          resources:
            requests:
              memory: 1Gi
            limits:
              memory: 2Gi
          startupProbe:
            httpGet: { path: /readyz, port: 6386 }
            periodSeconds: 10
            timeoutSeconds: 3
            failureThreshold: 360
          readinessProbe:
            httpGet: { path: /readyz, port: 6386 }
            periodSeconds: 5
            timeoutSeconds: 3
          livenessProbe:
            httpGet: { path: /livez, port: 6386 }
            periodSeconds: 10
            timeoutSeconds: 3
          volumeMounts:
            - { name: data, mountPath: /data }
            - { name: tmp, mountPath: /tmp }
      volumes:
        - name: data
          persistentVolumeClaim:
            claimName: crowkis-data
        - name: tmp
          emptyDir:
            sizeLimit: 64Mi
---
apiVersion: v1
kind: Service
metadata:
  name: crowkis
spec:
  selector:
    app: crowkis
  ports:
    - { name: resp, port: 6383, targetPort: 6383 }
    - { name: grpc, port: 6385, targetPort: 6385 }`;

const link = "font-semibold text-crow underline underline-offset-2";

export default function DocsDockerPage() {
  return (
    <article>
      <DocTitle
        eyebrow="Getting started"
        title="Running Crowkis with Docker"
        lead="Crowkis ships as one Docker image. This page covers everything about running it: on your own machine, for other machines with a token, with Docker Compose, and on Kubernetes, plus backups, memory, health checks and fixes for common problems."
      />

      <DocP>The shortest path, for your own machine:</DocP>
      <DocCode code={RUN_LOCAL} />
      <DocP>
        That starts Crowkis with its cache on <code className="inline">localhost:6383</code> and
        its dashboard on{" "}
        <a href="http://localhost:6384" className={link}>
          http://localhost:6384
        </a>
        . New to Crowkis? The{" "}
        <Link href="/docs/quickstart" className={link}>
          quickstart
        </Link>{" "}
        walks through it step by step.
      </DocP>

      <DocH2 id="tags">Tags and platforms</DocH2>
      <DocP>
        The image is <code className="inline">crowkis/crowkis</code> on Docker Hub. It is the free
        Community edition and needs no key.
      </DocP>
      <DocTable
        head={["Tag", "What you get"]}
        rows={[
          [<code key="a" className="inline">0.5.2</code>, "Exactly version 0.5.2. Pin this in production."],
          [<code key="b" className="inline">0.5</code>, "The newest 0.5.x release."],
          [<code key="c" className="inline">latest</code>, "The newest release."],
        ]}
      />
      <DocP>
        Each tag is built for <code className="inline">linux/amd64</code> (Intel and AMD) and{" "}
        <code className="inline">linux/arm64</code> (ARM, Apple Silicon included). Docker picks the
        right one for you, so the image runs on Linux, Windows and macOS.
      </DocP>

      <DocH2 id="ports">Ports</DocH2>
      <DocTable
        head={["Port", "What it is", "Who should reach it"]}
        rows={[
          ["6383", "The cache. Any Redis client and the Crowkis SDKs connect here.", "Your apps"],
          [
            "6384",
            "The dashboard and the management HTTP API. Read-only for anyone who can reach it. Inside the container it answers on loopback only, unless you set CROWKIS_MANAGEMENT_BIND_HOST=0.0.0.0.",
            "You, on a private network",
          ],
          ["6385", "gRPC, as plain h2c (no TLS).", "Apps that use gRPC, behind TLS"],
          ["6386", "Health probes: /livez and /readyz.", "Docker, Kubernetes, your monitoring"],
        ]}
      />
      <DocP>
        You only publish the ports you use. The one-line command above publishes 6383 and 6384, on
        this machine only.
      </DocP>

      <DocH2 id="local">Run on your own machine</DocH2>
      <DocCode code={RUN_LOCAL} />
      <DocP>
        <code className="inline">127.0.0.1</code> in each <code className="inline">-p</code> means
        only programs on this computer can connect. That is why this command can set{" "}
        <code className="inline">CROWKIS_PROTECTED_MODE=off</code>, which lets clients in without a
        token. Do not use protected mode off on a port other machines can reach.
      </DocP>

      <DocH2 id="reachable">Run for other machines, with a token</DocH2>
      <DocP>
        When apps on other machines connect, Crowkis needs a token: one long secret that every
        client sends before it reads or writes. There is one token per server, set with{" "}
        <code className="inline">CROWKIS_AUTH_TOKEN</code>. Make one:
      </DocP>
      <DocCode
        code={`export CROWKIS_AUTH_TOKEN=$(openssl rand -hex 32)
echo $CROWKIS_AUTH_TOKEN
# 3f9c...   (64 letters and digits: save it somewhere safe, your clients need it)`}
      />
      <DocP>
        A token shorter than 32 characters works but logs a warning. Then start Crowkis with the
        cache port open to the network and the dashboard still on this machine. A bare{" "}
        <code className="inline">-e CROWKIS_AUTH_TOKEN</code> passes the value from your terminal into
        the container:
      </DocP>
      <DocCode code={RUN_REMOTE} />
      <DocP>Every client now sends the token. Without it, the server answers:</DocP>
      <DocCode
        code={`redis-cli -h crowkis.internal -p 6383 CGET "Which city is the capital of France?"
# (error) NOAUTH Authentication required`}
      />
      <DocP>
        Here is how each client sends it (replace <code className="inline">crowkis.internal</code>{" "}
        with your server&apos;s address):
      </DocP>
      <CodeTabs
        tabs={[
          { label: "python", copyText: PY_TOKEN, content: PY_TOKEN },
          { label: "node", copyText: NODE_TOKEN, content: NODE_TOKEN },
          { label: "redis-cli", copyText: CLI_TOKEN, content: CLI_TOKEN },
        ]}
      />
      <DocNote>
        The token also guards every write to the management API (send it as{" "}
        <code className="inline">Authorization: Bearer &lt;token&gt;</code>), every gRPC call, and the
        LLM gateway. Reading the dashboard needs no token, so keep port 6384 on a private network:
        what it shows includes question previews. Before you open the gRPC port 6385 to other
        machines, put TLS in front of it.
      </DocNote>

      <DocH2 id="compose">Docker Compose</DocH2>
      <DocP>
        Compose keeps your settings in a file, so you start Crowkis the same way every time. Make a
        folder with two files. First <code className="inline">docker-compose.yml</code>:
      </DocP>
      <DocCode title="yaml" code={COMPOSE} />
      <DocP>
        Then a <code className="inline">.env</code> file next to it, holding the token, readable by
        you only:
      </DocP>
      <DocCode
        code={`echo "CROWKIS_AUTH_TOKEN=$(openssl rand -hex 32)" > .env
chmod 600 .env`}
      />
      <DocP>Start it and check it:</DocP>
      <DocCode
        code={`docker compose up -d
# Container crowkis  Started

docker compose ps
# NAME      ...   STATUS
# crowkis   ...   Up 10 seconds (healthy)`}
      />
      <DocP>
        This file adds a few safety settings: the container&apos;s own files are read-only, it runs
        with no extra Linux privileges, and it gets a 2 GB memory limit. Compose names the volume
        after your folder (for example <code className="inline">myapp_crowkis-data</code>). To
        open the cache to other machines, change <code className="inline">127.0.0.1:6383:6383</code>{" "}
        to <code className="inline">6383:6383</code>; the token already protects it.
      </DocP>
      <DocCode
        code={`docker compose logs -f crowkis   # follow the logs
docker compose down              # stop, keep your data
docker compose down -v           # stop AND delete your data volume`}
      />

      <DocH2 id="data">Your data and backups</DocH2>
      <DocP>
        Crowkis keeps everything in <code className="inline">/data</code> inside the container.
        Mount a volume there (<code className="inline">-v crowkis-data:/data</code>) and your
        answers survive restarts, crashes and new versions of the image. Removing the container does
        not remove the volume; only <code className="inline">docker volume rm crowkis-data</code>{" "}
        does.
      </DocP>
      <DocP>
        To back up, stop Crowkis, copy the volume into a file, and start it again. These commands
        are for a Linux or macOS terminal, and use a tiny helper container to read the volume:
      </DocP>
      <DocCode
        code={`docker stop crowkis
docker run --rm -v crowkis-data:/data -v "$PWD":/backup alpine tar czf /backup/crowkis-data-backup.tgz -C /data .
docker start crowkis
# crowkis-data-backup.tgz is now in this folder`}
      />
      <DocP>
        To restore, remove the container (the old volume stays), unpack the backup into a new
        volume, and start Crowkis on it:
      </DocP>
      <DocCode
        code={`docker rm -f crowkis
docker run --rm -v crowkis-data-restored:/data -v "$PWD":/backup alpine tar xzf /backup/crowkis-data-backup.tgz -C /data
docker run -d --name crowkis -p 127.0.0.1:6383:6383 -p 127.0.0.1:6384:6384 -e CROWKIS_PROTECTED_MODE=off -e CROWKIS_MANAGEMENT_BIND_HOST=0.0.0.0 -v crowkis-data-restored:/data crowkis/crowkis:latest`}
      />
      <DocNote>
        The backup holds everything Crowkis stores, so keep it as private as the server itself.
      </DocNote>

      <DocH2 id="memory">Memory</DocH2>
      <DocP>
        Give Crowkis at least 1 GB of memory. The two models inside the image use about half of that
        before any data. Crowkis watches its own memory: when it reaches 90% of the container&apos;s
        limit (or of the machine&apos;s memory, if the container has no limit), it refuses new
        writes rather than run out of memory.
      </DocP>
      <DocCode
        code={`# docker run: add --memory
docker run -d --name crowkis --memory 2g -p 127.0.0.1:6383:6383 -p 127.0.0.1:6384:6384 -e CROWKIS_PROTECTED_MODE=off -e CROWKIS_MANAGEMENT_BIND_HOST=0.0.0.0 -v crowkis-data:/data crowkis/crowkis:latest`}
      />
      <DocP>
        In Compose, set <code className="inline">mem_limit</code> as in the file above. The compose
        file in the Crowkis repository reads it from <code className="inline">CROWKIS_MEMORY_LIMIT</code>{" "}
        in <code className="inline">.env</code> (default <code className="inline">2g</code>). That
        variable is for Compose only: passed to <code className="inline">docker run -e</code> it
        changes nothing, so use <code className="inline">--memory</code> there.
      </DocP>

      <DocH2 id="health">Health checks</DocH2>
      <DocP>
        Port 6386 answers two questions. <code className="inline">/livez</code> asks &quot;is the
        process alive?&quot; and says yes even while Crowkis is still loading its data.{" "}
        <code className="inline">/readyz</code> asks &quot;can it serve requests now?&quot; and answers
        503 until loading is done, then 200. Both answer{" "}
        <code className="inline">{`{"status":"ok"}`}</code> when healthy.
      </DocP>
      <DocP>
        The image has a built-in Docker health check on <code className="inline">/livez</code> every
        10 seconds, so <code className="inline">docker ps</code> shows{" "}
        <code className="inline">(healthy)</code> once it is up. To read it or call a probe yourself:
      </DocP>
      <DocCode
        code={`docker inspect --format '{{.State.Health.Status}}' crowkis
# healthy

docker exec crowkis wget -qO- http://127.0.0.1:6386/readyz
# {"status":"ok"}`}
      />
      <DocP>
        To reach the probes from outside the container, publish the port as well, for example{" "}
        <code className="inline">-p 127.0.0.1:6386:6386</code>.
      </DocP>

      <DocH2 id="domain">Dashboard on a domain name</DocH2>
      <DocP>
        A browser can open the dashboard by <code className="inline">localhost</code> or an IP
        address with nothing else set. If you serve it under a name, such as behind a reverse proxy,
        tell Crowkis the name:
      </DocP>
      <DocCode code={`-e CROWKIS_MANAGEMENT_ALLOWED_HOSTS=crowkis.yourco.com`} />
      <DocP>
        Separate several names with commas. Names only: no <code className="inline">https://</code>{" "}
        and no port. Without it, a browser on that name gets an error that says what to add:
      </DocP>
      <DocCode
        code={`{"error":"unauthorized","reason":"this request names the server by a host name it was not told is its own","remedy":"open the dashboard by localhost or by IP address, or list the name in CROWKIS_MANAGEMENT_ALLOWED_HOSTS (comma-separated) and restart"}`}
      />
      <DocP>
        This stops another website from reading your dashboard through your own browser. curl,
        Prometheus and the SDKs do not need it.
      </DocP>

      <DocH2 id="kubernetes">Kubernetes</DocH2>
      <DocP>
        Run one Crowkis pod with a persistent volume. Crowkis is a single-writer server, so keep{" "}
        <code className="inline">replicas: 1</code>. First, store the token in a Secret:
      </DocP>
      <DocCode
        code={`kubectl create secret generic crowkis-auth --from-literal=CROWKIS_AUTH_TOKEN="$(openssl rand -hex 32)"
# secret/crowkis-auth created`}
      />
      <DocP>
        Then save this as <code className="inline">crowkis.yaml</code>:
      </DocP>
      <DocCode title="yaml" code={K8S} />
      <DocCode
        code={`kubectl apply -f crowkis.yaml
kubectl rollout status deployment/crowkis
# deployment "crowkis" successfully rolled out`}
      />
      <DocP>A few lines in that file matter more than they look:</DocP>
      <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-ink-soft">
        <li>
          <code className="inline">enableServiceLinks: false</code> stops Kubernetes from adding a{" "}
          <code className="inline">CROWKIS_PORT=tcp://...</code> variable for the Service named{" "}
          <code className="inline">crowkis</code>. Crowkis reads that name as its own setting and
          refuses to start with it.
        </li>
        <li>
          All three probes use port 6386, which answers before the data has loaded. The startup
          probe allows up to an hour of loading (360 tries, 10 seconds apart); raise{" "}
          <code className="inline">failureThreshold</code> for very large caches.
        </li>
        <li>
          <code className="inline">strategy: Recreate</code> stops the old pod before the new one
          starts, so two pods never open the same data.
        </li>
      </ul>
      <DocP>
        Apps in the cluster connect to <code className="inline">crowkis:6383</code> with the token.
        The dashboard stays inside the pod; open it from your machine with a port-forward, then
        browse to <code className="inline">http://localhost:6384</code>:
      </DocP>
      <DocCode code={`kubectl port-forward deploy/crowkis 6384:6384`} />

      <DocH2 id="licence">Licence (Enterprise image only)</DocH2>
      <DocP>
        The public <code className="inline">crowkis/crowkis</code> image is the Community edition. A
        licence cannot turn on any Enterprise feature in it: Enterprise is a separate, licensed image (
        <Link href="/docs/editions" className={link}>
          see the editions
        </Link>
        , and ask at crowkis.com). If you run the Enterprise image, give it your licence in one of
        two ways:
      </DocP>
      <DocCode
        code={`# As an environment variable (base64 of the licence file)
-e CROWKIS_LICENSE_KEY="$(base64 < license.json | tr -d '\\n')"

# Or as a read-only file
-v "$PWD/license.json":/etc/crowkis/license.json:ro`}
      />
      <DocP>When both are set, the environment variable wins.</DocP>

      <DocH2 id="troubleshooting">Troubleshooting</DocH2>

      <h3 className="mt-8 font-display text-lg font-bold text-ink">Every lookup misses, or clients get DENIED</h3>
      <DocP>
        With no token set and protected mode on (the default), Crowkis refuses every client that is
        not on loopback. Behind Docker&apos;s networking, no client is on loopback, so a working
        server looks like an empty cache. redis-cli shows:
      </DocP>
      <DocCode
        code={`(error) DENIED Crowkis is in protected mode: no CROWKIS_AUTH_TOKEN is configured and this connection is not from loopback. ...`}
      />
      <DocP>
        The SDKs report <code className="inline">connection closed</code>, and the server log says:
      </DocP>
      <DocCode
        code={`crowkis: WARNING: listening on 0.0.0.0 with no CROWKIS_AUTH_TOKEN and protected mode on, so every connection that is not from loopback will be DENIED. ...`}
      />
      <DocP>
        Fix: set <code className="inline">CROWKIS_AUTH_TOKEN</code> and send it from your clients
        (<a href="#reachable" className={link}>see above</a>), or, if the ports are published on{" "}
        <code className="inline">127.0.0.1</code> only, set{" "}
        <code className="inline">CROWKIS_PROTECTED_MODE=off</code>.
      </DocP>

      <h3 className="mt-8 font-display text-lg font-bold text-ink">No matching manifest for linux/amd64</h3>
      <DocP>
        Image tags up to 0.5.1 were built for ARM only, so Intel and AMD machines could not pull
        them. 0.5.2, <code className="inline">0.5</code> and <code className="inline">latest</code>{" "}
        are built for both. Pull a current tag:
      </DocP>
      <DocCode code={`docker pull crowkis/crowkis:0.5.2`} />

      <h3 className="mt-8 font-display text-lg font-bold text-ink">Port is already allocated</h3>
      <DocCode
        code={`docker: Error response from daemon: ... Bind for 127.0.0.1:6383 failed: port is already allocated`}
      />
      <DocP>
        Something else, often another Crowkis container, already uses that port. Stop it,
        or publish Crowkis on another host port, for example{" "}
        <code className="inline">-p 127.0.0.1:7383:6383</code>, and connect to 7383. The failed run
        still created a container, so remove it before you try again:
      </DocP>
      <DocCode code={`docker rm crowkis`} />

      <h3 className="mt-8 font-display text-lg font-bold text-ink">Permission denied on a folder you mounted</h3>
      <DocP>
        Crowkis runs as user id 999, not as root. If you mount a folder from your machine (
        <code className="inline">-v ./crowkis-data:/data</code>) on Linux and that folder belongs to
        another user, Crowkis stops with:
      </DocP>
      <DocCode
        code={`crowkis: fatal: cannot open database at "/data": failed to open lock file "/data/LOCK": Permission denied (os error 13)`}
      />
      <DocP>Give the folder to user 999 and keep it private:</DocP>
      <DocCode
        code={`sudo chown -R 999:999 ./crowkis-data
sudo chmod 700 ./crowkis-data`}
      />
      <DocP>A named volume, as in the examples on this page, avoids this.</DocP>

      <h3 className="mt-8 font-display text-lg font-bold text-ink">The dashboard does not load</h3>
      <DocP>
        If <code className="inline">curl http://localhost:6384/health</code> answers{" "}
        <code className="inline">Empty reply from server</code>, the container was started without{" "}
        <code className="inline">-e CROWKIS_MANAGEMENT_BIND_HOST=0.0.0.0</code>, so the dashboard
        only listens inside the container. Remove the container and start it again with that
        setting; your data stays in the volume.
      </DocP>

      <DocPager prev={["Quickstart", "/docs/quickstart"]} next={["Upgrading to 0.5.2", "/docs/upgrading"]} />
    </article>
  );
}
