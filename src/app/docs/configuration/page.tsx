import { Metadata } from "next";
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
  title: "Crowkis configuration: environment variables (0.5.2)",
  description:
    "Every environment variable the Crowkis 0.5.2 server reads, with its default and when to change it, plus how the crowkis.toml config file works.",
  alternates: { canonical: "/docs/configuration" },
  openGraph: {
    title: "Crowkis configuration: environment variables (0.5.2) | Crowkis docs",
    description:
      "Every environment variable the Crowkis 0.5.2 server reads, with its default and when to change it, plus how the crowkis.toml config file works.",
    url: "/docs/configuration",
    type: "article",
  },
  keywords: [
    "Crowkis environment variables",
    "crowkis.toml",
    "semantic cache configuration",
    "CROWKIS_AUTH_TOKEN",
    "LLM cache Docker configuration",
    "self-hosted LLM cache settings",
  ],
};

function C({ children }: { children: string }) {
  return <code className="inline">{children}</code>;
}

function H3({ children }: { children: string }) {
  return <h3 className="mt-8 font-display text-lg font-bold">{children}</h3>;
}

/** name, what it does, default, when to change it */
type Var = [string, string, string, string];

function Vars({ rows }: { rows: Var[] }) {
  return (
    <DocTable
      head={["Variable", "What it does", "Default", "When to change it"]}
      rows={rows.map(([name, what, def, when]) => [
        <C key="n">{name}</C>,
        what,
        def === "" ? "unset" : <C key="d">{def}</C>,
        when,
      ])}
    />
  );
}

const link = "font-semibold text-crow underline underline-offset-2";
const ENT = " Enterprise only.";

export default function ConfigurationPage() {
  return (
    <article>
      <DocTitle
        eyebrow="Reference"
        title="Configuration"
        lead="Crowkis runs with no settings at all. When you do want to change something, you set an environment variable (a named value the server reads when it starts) or write the same setting in a config file. This page lists every variable the 0.5.2 server reads, what it does, its default, and when you would change it."
      />

      <DocH2 id="quick-example">A first example</DocH2>
      <DocP>
        Most people change one thing first: the token that protects the cache. Pass it with{" "}
        <C>-e</C> when you start the container, then send the same token from your client.
      </DocP>
      <DocCode
        title="shell"
        code={`docker run -d --name crowkis \\
  -p 6383:6383 -p 127.0.0.1:6384:6384 \\
  -e CROWKIS_AUTH_TOKEN=$(openssl rand -hex 32) \\
  -e CROWKIS_MANAGEMENT_BIND_HOST=0.0.0.0 \\
  -v crowkis-data:/data crowkis/crowkis:latest`}
      />
      <DocP>
        A variable is read once, when the server starts. To change one, stop the container and
        start it again with the new value. To see the value every setting ended up with, and where
        it came from, run <C>crowkis config</C> inside the container:
      </DocP>
      <DocCode
        title="shell"
        code={`docker exec crowkis crowkis config
# SETTING                      VALUE                               SOURCE
# server.port                  6383                                default
# server.protected_mode        off                                 env CROWKIS_PROTECTED_MODE
# cache.confidence_threshold   0.85                                file
# ...`}
      />

      <DocH2 id="config-file">The config file</DocH2>
      <DocP>
        Some settings can also live in a file named <C>crowkis.toml</C>. Each key in the file is
        the same setting as one environment variable, and the two are interchangeable. In the
        Docker image, Crowkis reads <C>/etc/crowkis/crowkis.toml</C>, so you mount your file
        there:
      </DocP>
      <DocCode
        title="crowkis.toml"
        code={`[cache]
confidence_threshold = 0.85`}
      />
      <DocCode
        title="shell"
        code={`docker run -d --name crowkis -p 127.0.0.1:6383:6383 \\
  -e CROWKIS_PROTECTED_MODE=off \\
  -v ./crowkis.toml:/etc/crowkis/crowkis.toml:ro \\
  -v crowkis-data:/data crowkis/crowkis:latest

docker logs crowkis 2>&1 | grep config
# crowkis: config /etc/crowkis/crowkis.toml loaded (1 setting applied, 0 kept from the environment)`}
      />
      <DocP>
        When the same setting is in both places, the environment variable wins, then the file,
        then the built-in default. The Docker image already sets some variables itself:{" "}
        <C>CROWKIS_BIND_HOST</C>, <C>CROWKIS_DATA_DIR</C>, <C>CROWKIS_MAX_CONNECTIONS</C>,{" "}
        <C>CROWKIS_BLOCK_CACHE_BYTES</C>, <C>CROWKIS_STRUCTURED_LOGS</C> and{" "}
        <C>CROWKIS_LICENSE_PATH</C>. In Docker, change those with <C>-e</C>, not in the file.
        The server log says &quot;already set in the environment, keeping that&quot; when this
        happens.
      </DocP>
      <DocTable
        head={["Section", "Keys (and the variable each one sets)"]}
        rows={[
          [<C key="s">[server]</C>, "port (CROWKIS_PORT), dashboard_port (CROWKIS_DASHBOARD_PORT), grpc_port (CROWKIS_GRPC_PORT), probe_port (CROWKIS_PROBE_PORT), bind_host (CROWKIS_BIND_HOST), management_bind_host (CROWKIS_MANAGEMENT_BIND_HOST), data_dir (CROWKIS_DATA_DIR), max_connections (CROWKIS_MAX_CONNECTIONS), protected_mode (CROWKIS_PROTECTED_MODE), auth_token (CROWKIS_AUTH_TOKEN), structured_logs (CROWKIS_STRUCTURED_LOGS)"],
          [<C key="s">[security]</C>, "mode (CROWKIS_SECURITY_MODE)"],
          [<C key="s">[cache]</C>, "similarity_threshold (CROWKIS_SIMILARITY_THRESHOLD), confidence_threshold (CROWKIS_CONFIDENCE_THRESHOLD), max_entries (CROWKIS_MAX_ENTRIES), maxmemory_mb (CROWKIS_MAXMEMORY_MB)"],
          [<C key="s">[storage]</C>, "block_cache_bytes (CROWKIS_BLOCK_CACHE_BYTES)"],
          [<C key="s">[embed]</C>, "model_path (CROWKIS_EMBED_MODEL), vocab_path (CROWKIS_EMBED_VOCAB), cross_encoder_path (CROWKIS_CROSS_ENCODER_MODEL)"],
          [<C key="s">[compliance]</C>, "mode (CROWKIS_COMPLIANCE_MODE)"],
          [<C key="s">[license]</C>, "path (CROWKIS_LICENSE_PATH)"],
          [<C key="s">[curva]</C>, "url (CROWKIS_CURVA_URL), api_key (CROWKIS_CURVA_KEY), model (CROWKIS_CURVA_MODEL), wire (CROWKIS_CURVA_WIRE)"],
        ]}
      />
      <DocP>
        Every other variable on this page has no config file key: set it as an environment
        variable. A key the file does not support stops the server instead of being ignored, so
        a typo cannot silently do nothing. The error names the key and lists the supported ones:
      </DocP>
      <DocCode
        title="server log"
        code={`crowkis: fatal: /etc/crowkis/crowkis.toml: key is not supported by this build and would have been ignored: tenants.max. Remove them, or set the matching variable instead. Supported keys: server.data_dir (CROWKIS_DATA_DIR), ...`}
      />

      <H3>Where Crowkis looks, and why two files is an error</H3>
      <DocP>
        Outside Docker, Crowkis uses the first file it finds, in this order:
      </DocP>
      <DocTable
        head={["Order", "Location"]}
        rows={[
          ["1", <span key="l"><C>CROWKIS_CONFIG_PATH</C>, when set (the Docker image sets it to <C>/etc/crowkis/crowkis.toml</C>)</span>],
          ["2", <span key="l"><C>crowkis server --config &lt;file&gt;</C></span>],
          ["3", <C key="l">$HOME/.crowkis/crowkis.toml</C>],
          ["4", <span key="l"><C>/etc/crowkis/crowkis.toml</C> (Linux and macOS)</span>],
          ["5", <span key="l"><C>&lt;binary folder&gt;/../etc/crowkis/crowkis.toml</C>, then <C>&lt;binary folder&gt;/crowkis.toml</C></span>],
          ["6", <span key="l"><C>./crowkis.toml</C> in the folder you start the server from</span>],
        ]}
      />
      <DocP>
        The file in the current folder comes last on purpose. That file can set the token and the
        data folder, and a <C>crowkis.toml</C> that arrived inside a downloaded project is not
        necessarily yours. So when one of the files in places 3 to 5 exists and a{" "}
        <C>./crowkis.toml</C> exists too, and nothing named which to use, the server refuses to
        start rather than guess:
      </DocP>
      <DocCode
        title="server log"
        code={`crowkis: fatal: two config files exist and none was chosen: /etc/crowkis/crowkis.toml (operator-level) and /tmp/w/crowkis.toml (working directory). Crowkis does not guess between them. Name the one to use: crowkis server --config <file>, or set CROWKIS_CONFIG_PATH=<file>`}
      />
      <DocP>
        To fix it, name the file you mean with <C>--config</C> or <C>CROWKIS_CONFIG_PATH</C>, or
        remove the one you do not want.
      </DocP>

      <DocH2 id="network">Network and ports</DocH2>
      <DocP>
        Crowkis opens four ports. Each one defaults to the cache port plus a fixed step, so moving
        the cache port moves the others with it.
      </DocP>
      <Vars
        rows={[
          ["CROWKIS_PORT", "The cache port: where Redis clients and the SDKs connect.", "6383", "Another program already uses 6383."],
          ["CROWKIS_DASHBOARD_PORT", "The dashboard and management HTTP API.", "cache port + 1 (6384)", "You need the dashboard on a specific port. Set it for the CLI tools too (crowkis top, history, mcp), which look for it here."],
          ["CROWKIS_GRPC_PORT", "The gRPC API (plain h2c, no TLS).", "cache port + 2 (6385)", "You need gRPC on a specific port."],
          ["CROWKIS_PROBE_PORT", "Health checks: /livez and /readyz.", "cache port + 3 (6386)", "Your orchestrator probes another port."],
          ["CROWKIS_BIND_HOST", "The address the cache and gRPC ports listen on. 127.0.0.1 accepts only this machine.", "127.0.0.1 (0.0.0.0 in the Docker image)", "Outside Docker, set 0.0.0.0 to accept other machines, and set CROWKIS_AUTH_TOKEN with it."],
          ["CROWKIS_MANAGEMENT_BIND_HOST", "The address the dashboard port listens on.", "127.0.0.1", "In Docker, set 0.0.0.0 so -p can reach the dashboard. Keep the published port on 127.0.0.1 or a private network: reading the dashboard needs no key."],
          ["CROWKIS_MANAGEMENT_ALLOWED_HOSTS", "DNS names the dashboard is served under, comma-separated. A browser request with no token is answered only for localhost, an IP address or a name listed here.", "", "You serve the dashboard under a name such as dash.example.com."],
          ["CROWKIS_MAX_CONNECTIONS", "Most client connections at once. Extra connections wait instead of being dropped.", "10000", "You have many more clients, or want a lower ceiling."],
          ["CROWKIS_IDLE_TIMEOUT_MS", "Closes a client connection that sends nothing for this long. 0 turns it off.", "900000 (15 minutes)", "Your clients keep idle connections open longer."],
          ["CROWKIS_FRAME_TIMEOUT_MS", "How long a client has to finish sending a command once it starts; large commands get more time per MiB.", "5000", "Clients on slow links send very large commands."],
          ["CROWKIS_DRAIN_TIMEOUT_MS", "On shutdown, how long Crowkis waits for commands in progress to finish.", "10000", "Your shutdown window is shorter or longer."],
          ["CROWKIS_HEALTH_CACHE_MS", "How long a health check result is reused.", "2000", "Rarely."],
          ["CROWKIS_HEALTH_TIMEOUT_MS", "How long a health check may take before it counts as failed.", "2000", "Rarely."],
        ]}
      />
      <DocNote>
        <C>CROWKIS_BIND_ADDR</C>, <C>CROWKIS_MANAGEMENT_BIND_ADDR</C>, <C>CROWKIS_RESP_PORT</C>,{" "}
        <C>CROWKIS_HTTP_PORT</C>, <C>CROWKIS_GRPC_HOST_PORT</C>, <C>CROWKIS_CONTAINER_NAME</C>,{" "}
        <C>CROWKIS_MEMORY_LIMIT</C>, <C>CROWKIS_LOG_MAX_SIZE</C> and <C>CROWKIS_LOG_MAX_FILE</C>{" "}
        are read by the <C>docker-compose.yml</C> in the repository, not by the server. They
        decide which host address and ports Docker publishes, the container&apos;s memory limit
        and log rotation. Setting them with <C>docker run -e</C> does nothing.
      </DocNote>

      <DocH2 id="security">Security and auth</DocH2>
      <Vars
        rows={[
          ["CROWKIS_AUTH_TOKEN", "The one secret of the server. RESP AUTH, every gRPC call, the LLM gateway and every HTTP write take it. Reads of the dashboard need no key.", "", "Always, before other machines can reach the server. Make it with openssl rand -hex 32. Under 32 characters logs a warning. Without it, HTTP writes are refused."],
          ["CROWKIS_PROTECTED_MODE", "With no token set, refuses every connection that does not come from this machine.", "on", "Set off only when the port is already private, for example published on 127.0.0.1. In Docker no client is on loopback, so without a token or off, every connection is denied."],
          ["CROWKIS_SECURITY_MODE", "strict refuses a write that fails the anti-poisoning checks (an answer that does not fit its question, for example). permissive records the same signals but keeps the write.", "strict", "Only if real answers are refused and you accept the risk."],
          ["CROWKIS_LOG_QUERY_PREVIEWS", "1 puts the start of each question in the logs.", "0", "Debugging on a machine with no real user data. Leave it off in production."],
          ["CROWKIS_PII_NATIONAL_ID_PATTERNS", "Extra national ID number shapes to redact, comma-separated, such as AAA-DDDD-A or DDD DDD DDD:luhn. Added to the built-in ones, never replacing them.", "", "Your users have ID numbers from a country the defaults miss."],
          ["CROWKIS_PII_NATIONAL_ID_CUES", "Extra words that signal a national ID number follows, comma-separated.", "", "Together with the patterns above."],
          ["CROWKIS_COMPLIANCE_MODE", "The compliance posture recorded for this server: none, soc2, hipaa, gdpr-eu or fedramp.", "none", "You want your compliance reports to name the controls you work to."],
          ["CROWKIS_AUDIT_RETENTION_DAYS", "Days the audit log of privileged actions is kept. Unset keeps it forever.", "", "Your policy says how long to keep audit records."],
          ["CROWKIS_ADMIN_RATE_LIMIT_BURST", "HTTP requests a caller without the token may make in a burst, per address.", "60", "Many tools without the token poll the API from one address."],
          ["CROWKIS_ADMIN_RATE_LIMIT_RPS", "Requests per second that burst refills at.", "1", "Same as above."],
          ["CROWKIS_RECORDER", "1 turns on the tamper-evident recorder of every cache decision." + ENT, "off", "You need a provable record of what was served."],
          ["CROWKIS_RECORDER_MODE", "strict refuses a request when the recorder cannot write; besteffort serves it anyway." + ENT, "strict", "Availability matters more than a complete record."],
          ["CROWKIS_RECORDER_CHECKPOINT_SECS", "Seconds between recorder checkpoints (at least 10)." + ENT, "300", "Rarely."],
          ["CROWKIS_RECORDER_RETENTION_DAYS", "Days of records a recorder export covers when the request does not say." + ENT, "180", "Your retention policy differs."],
        ]}
      />

      <DocH2 id="memory">Memory and limits</DocH2>
      <DocP>
        These keep memory use bounded. On the Free edition the limit of 50,000 cached answers and
        3 tenants applies whatever you set here.
      </DocP>
      <Vars
        rows={[
          ["CROWKIS_MAXMEMORY_MB", "Memory ceiling in MB. Past it, writes are refused instead of the machine running out of memory. 0 turns the guard off.", "90% of the machine's memory", "The machine runs other programs, or the container has a memory limit: set it below that limit."],
          ["CROWKIS_MAX_ENTRIES", "Most stored entries. 0 means no ceiling of its own.", "0", "You want a hard cap on entries."],
          ["CROWKIS_BLOCK_CACHE_BYTES", "Memory kept for recently read disk blocks. Takes a byte count or a size such as 256MB.", "64m", "Your cache is bigger than memory and reads hit the disk often."],
          ["CROWKIS_EMBED_CACHE_SIZE", "How many recent question vectors are kept, so a repeated question skips the model.", "10000", "Many questions repeat and you have memory to spare."],
          ["CROWKIS_MEMORY_MAX_PER_USER", "Most agent memory facts per agent and user. The oldest are forgotten past it.", "500", "Agents need to remember more per user."],
          ["CROWKIS_MEMORY_HALFLIFE_SECS", "How fast older memory facts rank lower in recall: after this long a fact counts half as much.", "2592000 (30 days)", "Your facts go stale faster or slower."],
          ["CROWKIS_SESSION_MAX_TURNS", "Most turns kept per CSESSION conversation. The oldest drop off.", "500", "Conversations are longer."],
          ["CROWKIS_GRAPH_MAX_EDGES", "Most links kept per subject in graph memory (CMEMLINK).", "512", "Rarely."],
          ["CROWKIS_GRAPH_TTL_SECS", "How long a graph memory link lives.", "7776000 (90 days)", "Links should last longer or shorter."],
          ["CROWKIS_QUERY_LOG_MAX_BYTES", "Size cap of the query log behind the dashboard's history.", "64 MiB", "You need more history on the dashboard."],
          ["CROWKIS_QUERY_LOG_RETENTION_DAYS", "Days of query log kept, from 1 to 365.", "30", "Keep less for privacy, or more for analysis."],
          ["CROWKIS_TRUST_LEDGER_MAX_BYTES", "Size cap of the write trust records.", "64 MiB", "Rarely."],
          ["CROWKIS_BUSY_THRESHOLD_PERCENT", "How full the internal command queue may get (1 to 100) before new commands get a busy reply.", "90", "Rarely."],
          ["CROWKIS_TOOL_TTL_SECS", "How long a cached tool result lives when CTOOLSET gives no EX.", "3600", "Your tool results change faster or slower."],
          ["CROWKIS_DOC_CHUNK_WORDS", "Words per chunk when CDOC ADD splits a document without CHUNK." + ENT, "40", "Your documents need bigger or smaller chunks."],
          ["CROWKIS_DEDUP_MAX_ENTRIES", "Most entries one CDEDUP run looks at." + ENT, "10000", "Large caches."],
          ["CROWKIS_AUDIO_MAX_CLIP_BYTES", "Largest spoken clip CAUDIOSET stores. Voice add-on (Enterprise).", "2 MB", "Your clips are longer."],
          ["CROWKIS_AUDIO_MAX_TENANT_BYTES", "Most audio bytes kept per tenant. Voice add-on (Enterprise).", "512 MB", "A tenant stores a lot of audio."],
        ]}
      />

      <DocH2 id="matching">Models and matching</DocH2>
      <DocP>
        These decide when a new question counts as the same as a stored one. The defaults were
        chosen to avoid serving a wrong answer; loosen them only after measuring on your own
        traffic.
      </DocP>
      <Vars
        rows={[
          ["CROWKIS_SIMILARITY_THRESHOLD", "Lowest similarity (0 to 1) for image lookups, and the default the management API reports. Text lookups use thresholds per question type, or THRESHOLD on CGET.", "0.88", "Rarely. To change one text lookup, send THRESHOLD with CGET."],
          ["CROWKIS_CONFIDENCE_THRESHOLD", "Lowest confidence a hit must score before it is returned. Below it, the caller is told to ask the model.", "0.80", "Too many good hits are discarded (lower it) or doubtful ones served (raise it)."],
          ["CROWKIS_CACHE_SCOPE_BY_MODEL", "Keeps answers stored for one MODEL apart from answers for another. off lets every model share one answer per question.", "on", "Only if all your models should share answers."],
          ["CROWKIS_VERIFY_HITS", "Runs a second check on a near match before serving it, to catch questions that look alike but ask the opposite.", "on", "Leave it on."],
          ["CROWKIS_VERIFY_THRESHOLD", "Score that second check must reach (0 to 1).", "0.40", "Rarely."],
          ["CROWKIS_VERIFY_BAND_TOP", "Similarity above which the second check is skipped (0.5 to 1). 1.0 checks every near match.", "1.0", "Only to trade safety for speed."],
          ["CROWKIS_ROUTE_SERVE", "With CGET WITHROUTE: confidence at or above this is routed to the cache.", "0.85", "You tune routing."],
          ["CROWKIS_ROUTE_CHEAP", "With CGET WITHROUTE: confidence at or above this (and below the one above) is routed to a cheaper model.", "0.60", "You tune routing."],
          ["CROWKIS_MODE", "production makes the server refuse to start when it cannot load its embedding model, instead of running without meaning matching.", "production in the Docker image", "Set development only on a test machine without the model."],
          ["CROWKIS_EMBED_MODEL", "Path to the embedding model (ONNX file).", "the bundled model", "You supply your own model."],
          ["CROWKIS_EMBED_VOCAB", "Path to that model's vocabulary file.", "the bundled vocabulary", "With your own model."],
          ["CROWKIS_EMBED_DIM", "Length of the vectors the model produces.", "384", "Your model produces a different length."],
          ["CROWKIS_CROSS_ENCODER_MODEL", "Path to the model that checks an answer fits its question and re-ranks CDOC results.", "the bundled model", "You supply your own."],
          ["CROWKIS_MATCH_MODEL", "Path to the model that checks two questions ask the same thing.", "the bundled model, when present", "You supply your own."],
          ["CROWKIS_EMBED_SESSIONS", "Model instances that embed in parallel, 1 to 32.", "one per CPU core, at most 8", "A machine with many cores."],
          ["CROWKIS_OFFLOAD_EMBEDDINGS", "Embeds questions on the connection's own worker instead of the shared one.", "on", "Leave it on."],
          ["CROWKIS_EMBEDDING_MODEL", "Name recorded with each entry for the embedding model.", "the bundled model's name", "With your own model."],
          ["CROWKIS_MODEL_VERSION", "Version recorded for an answer written with neither MODEL nor MODEL_VERSION.", "", "Rarely."],
          ["CROWKIS_SYNONYMS_PATH", "A file of extra synonyms used when questions are normalised.", "", "Your domain uses its own words for the same thing."],
          ["CROWKIS_MEM_CONSOLIDATE", "A new memory fact that contradicts an older one on the same subject retires the old one.", "on", "Rarely."],
          ["CROWKIS_MEM_CONSOLIDATE_SIM", "How similar (0 to 1) two facts must be to count as the same subject.", "0.35", "Rarely."],
          ["CROWKIS_MEM_KEYWORD_WEIGHT", "Weight (0 to 1) of shared words, next to meaning, in memory recall.", "0.15", "Rarely."],
          ["CROWKIS_MEM_RERANK", "Re-scores memory recall with the cross-encoder model.", "off", "Recall order matters more than speed."],
          ["CROWKIS_MEM_RERANK_CANDIDATES", "How many facts that re-scoring looks at.", "50", "With CROWKIS_MEM_RERANK."],
        ]}
      />

      <H3>Vector index tuning</H3>
      <DocP>
        These shape the index that finds similar questions. Most installs never touch them.
        Changing <C>CROWKIS_HNSW_M</C>, <C>CROWKIS_HNSW_M0</C> or <C>CROWKIS_HNSW_QUANT</C> after
        data exists makes the server refuse the saved index until you restore the old value.
      </DocP>
      <Vars
        rows={[
          ["CROWKIS_HNSW_M", "Links per point in the index.", "24", "Rarely."],
          ["CROWKIS_HNSW_M0", "Links per point on the bottom layer.", "48", "Rarely."],
          ["CROWKIS_HNSW_EF_CONSTRUCTION", "How widely the index searches when it adds a point.", "200", "Rarely."],
          ["CROWKIS_SEARCH_BEAM", "How widely a lookup searches.", "64, 128 or 192, growing with the index", "Recall measured too low on your data."],
          ["CROWKIS_HNSW_QUANT", "Stores vectors in a compact form to save memory.", "off", "Memory is tight."],
          ["CROWKIS_HNSW_RERANK", "Re-scores results with full vectors after a compact search.", "off", "With CROWKIS_HNSW_QUANT."],
          ["CROWKIS_HNSW_ADAPTIVE_EF", "Widens the search only when the top results are close together.", "off", "Rarely."],
          ["CROWKIS_HNSW_ADAPTIVE_EF_CHEAP", "Search width for clear cases.", "64", "With adaptive search."],
          ["CROWKIS_HNSW_ADAPTIVE_EF_EXPENSIVE", "Search width for close cases.", "256", "With adaptive search."],
          ["CROWKIS_HNSW_ADAPTIVE_EF_GAP", "How close the top results must be to count as a close case.", "0.02", "With adaptive search."],
          ["CROWKIS_HNSW_EXTEND_CANDIDATES", "Considers more neighbours when building the index.", "off", "Rarely."],
          ["CROWKIS_HNSW_SEED", "Fixes the random seed so a test run repeats exactly.", "", "Benchmarks only."],
        ]}
      />

      <H3>Decision engine (Curva)</H3>
      <DocP>
        Curva is optional and off by default. When it is on, Crowkis asks a model you choose, in
        the background, how long each stored answer stays correct and whether it is safe to
        share. The easiest way to set it up is <C>crowkis curva setup</C>, which writes the{" "}
        <C>[curva]</C> section of the config file. In Docker, set the variables instead.
      </DocP>
      <Vars
        rows={[
          ["CROWKIS_CURVA_URL", "The model endpoint's address, usually ending in /v1. Setting it turns Curva on.", "", "You want Curva on."],
          ["CROWKIS_CURVA_KEY", "The endpoint's API key. Give Curva a key of its own, so it is not rate limited exactly when your app is busiest.", "", "The endpoint needs a key."],
          ["CROWKIS_CURVA_MODEL", "The model to use. Unset uses the endpoint's only model; with several, startup stops and asks you to choose.", "", "The endpoint offers more than one model."],
          ["CROWKIS_CURVA_WIRE", "The request shape the endpoint speaks: chat-completions or messages.", "chat-completions", "Your endpoint speaks the messages shape."],
          ["CROWKIS_DECIDE_MIN_CONFIDENCE", "How sure the model must be before its verdict counts.", "0.80", "Rarely."],
          ["CROWKIS_DECIDE_CONCURRENCY", "Model calls in flight at once.", "8", "Your provider allows more or fewer."],
          ["CROWKIS_DECIDE_MAX_PER_DAY", "Most answers judged per day.", "no limit", "To cap what Curva spends."],
          ["CROWKIS_DECIDE_TTL_PERMANENT", "Lifetime in seconds of an answer judged permanent.", "1 year", "Rarely."],
          ["CROWKIS_DECIDE_TTL_SLOW", "Lifetime of an answer judged slow to change.", "30 days", "Rarely."],
          ["CROWKIS_DECIDE_TTL_OPERATIONAL", "Lifetime of an operational answer.", "1 hour", "Rarely."],
          ["CROWKIS_DECIDE_TTL_LIVE", "Lifetime of a live answer.", "5 minutes", "Rarely."],
          ["CROWKIS_DECIDE_PRICE_IN", "Price in USD per million input tokens, to report Curva's spend (needs PRICE_OUT too).", "", "You want spend shown."],
          ["CROWKIS_DECIDE_PRICE_OUT", "Price in USD per million output tokens.", "", "With PRICE_IN."],
          ["CROWKIS_DECIDE_SERVE_UNJUDGED", "1 serves an answer before its verdict, for at most ten minutes. By default an answer waits for its verdict.", "off", "Speed matters more than waiting for the check."],
          ["CROWKIS_DECIDE_UPSTREAM, CROWKIS_DECIDE_MODEL, CROWKIS_DECIDE_KEY_ENV", "Older names for the Curva endpoint, model and key. The CROWKIS_CURVA_ names win when both are set.", "", "Move to the CROWKIS_CURVA_ names."],
        ]}
      />

      <DocH2 id="storage">Storage and durability</DocH2>
      <Vars
        rows={[
          ["CROWKIS_DATA_DIR", "Folder holding the cache data, write-ahead log and index. It must survive restarts, or each restart starts empty.", "./.crow (/data in the Docker image)", "Outside Docker, point it at a lasting disk."],
          ["CROWKIS_WAL_SYNC_INTERVAL_MS", "Writes the log to disk on a timer instead of after every write. Faster, but up to this many milliseconds of acknowledged writes can be lost in a crash.", "", "You need more write speed and accept that risk."],
          ["CROWKIS_BACKUP_DIR", "Folder where CSAVE and CBGSAVE write backup archives.", "<data folder>/backups", "Backups should go to another disk."],
          ["CROWKIS_TTL_SWEEP_BUDGET_BYTES", "How much stored data one automatic sweep for expired entries may read.", "8 MiB", "Expired entries pile up faster than they are removed."],
        ]}
      />

      <DocH2 id="dashboard">Dashboard and metrics</DocH2>
      <Vars
        rows={[
          ["CROWKIS_STRUCTURED_LOGS", "Writes logs as JSON lines instead of the human start-up banner.", "off (on in the Docker image)", "You ship logs to a collector."],
          ["CROWKIS_TOKEN_COST_PER_1K", "Price in USD per 1,000 tokens that the dashboard uses to estimate money saved.", "0.015", "Set it to what your model costs you."],
          ["CROWKIS_STABLE_MODEL", "The model the canary and migration views treat as current. Falls back to CROWKIS_DEFAULT_MODEL, then CROWKIS_OLLAMA_MODEL.", "", "You use model canaries or migrations."],
        ]}
      />
      <DocP>
        The dashboard port, its listen address and allowed host names are in{" "}
        <a href="#network" className={link}>
          network and ports
        </a>
        ; the query log limits are in{" "}
        <a href="#memory" className={link}>
          memory and limits
        </a>
        .
      </DocP>

      <DocH2 id="gateway">Gateway (OpenAI-compatible proxy)</DocH2>
      <DocP>
        The gateway is an HTTP endpoint, <C>POST /v1/chat/completions</C>, that puts the cache in
        front of your model provider. It is Enterprise only and off by default: until you set{" "}
        <C>CROWKIS_GATEWAY=1</C>, Crowkis sends nothing to any provider. On the Free image a
        gateway call gets HTTP 402 with <C>enterprise_license_required</C>. Callers send{" "}
        <C>CROWKIS_AUTH_TOKEN</C> as a bearer token.
      </DocP>
      <Vars
        rows={[
          ["CROWKIS_GATEWAY", "1 turns the gateway on." + ENT, "off", "You want the proxy."],
          ["CROWKIS_GATEWAY_UPSTREAM", "Your provider's base URL. There is no built-in default: without it, calls fail with a message naming this variable." + ENT, "", "Always, with the gateway."],
          ["CROWKIS_GATEWAY_KEY", "Your provider's API key." + ENT, "", "Always, with the gateway."],
          ["CROWKIS_GATEWAY_WIRE", "The request shape the provider accepts: chat-completions or messages." + ENT, "chat-completions", "Your provider speaks the messages shape."],
          ["CROWKIS_GATEWAY_CACHE_TTL", "Lifetime in seconds of answers the gateway caches. 0 sets no expiry." + ENT, "0", "Answers should expire."],
          ["CROWKIS_GATEWAY_TIMEOUT_MS", "How long a provider call may take." + ENT, "60000", "Long answers time out."],
          ["CROWKIS_GATEWAY_CONNECT_TIMEOUT_MS", "How long connecting to the provider may take." + ENT, "5000", "Rarely."],
          ["CROWKIS_GATEWAY_MAX_RETRIES", "Retries of a failed provider call." + ENT, "2", "Your provider fails often, or you want no retries."],
          ["CROWKIS_GATEWAY_BACKOFF_BASE_MS", "Wait before the first retry; it doubles each time." + ENT, "200", "Rarely."],
          ["CROWKIS_GATEWAY_BACKOFF_CAP_MS", "Longest wait between retries." + ENT, "2000", "Rarely."],
          ["CROWKIS_GATEWAY_RPM", "Requests per minute each tenant may send." + ENT, "", "To limit tenants."],
          ["CROWKIS_GATEWAY_TPM", "Tokens per minute each tenant may use." + ENT, "", "To limit tenants."],
          ["CROWKIS_GATEWAY_ROUTED", "1 routes calls across the backends in CROWKIS_LLM_BACKENDS instead of one upstream." + ENT, "off", "You use several providers."],
          ["CROWKIS_LLM_BACKENDS", "A JSON list of provider backends for routing and fallback. Setting it also turns routing on." + ENT, "", "You use several providers."],
          ["CROWKIS_PROVIDER_<NAME>_KEY", "API keys that backends name by variable." + ENT, "", "With CROWKIS_LLM_BACKENDS."],
          ["CROWKIS_PROVIDER_KEY_ENV_ALLOWLIST", "Other variable names a backend may read its key from." + ENT, "", "Your keys use other names."],
          ["CROWKIS_LOCAL_BACKEND_ENDPOINT", "Address of a model server on your own machines, added as a backend (older name: CROWKIS_OLLAMA_ENDPOINT)." + ENT, "", "You run a local model."],
          ["CROWKIS_LOCAL_BACKEND_MODEL", "That local backend's model (older name: CROWKIS_OLLAMA_MODEL)." + ENT, "", "With the endpoint above."],
          ["CROWKIS_LOCAL_BACKEND_NAME", "That backend's name." + ENT, "local", "Rarely."],
          ["CROWKIS_LOCAL_BACKEND_WIRE", "That backend's request shape." + ENT, "chat-completions", "Your local server speaks the messages shape."],
          ["CROWKIS_FALLBACK_RESPONSE", "Text returned when no backend can be reached." + ENT, "a short retry message", "You want your own wording."],
          ["CROWKIS_PROMPT_CACHE", "Marks long system prompts so the provider's own prompt cache can bill them at its lower rate." + ENT, "on", "Rarely."],
          ["CROWKIS_PROMPT_CACHE_MIN_CHARS", "Shortest system prompt, in characters, that gets marked." + ENT, "4096", "Rarely."],
          ["CROWKIS_MESSAGES_API_VERSION", "Version header sent to providers that speak the messages shape." + ENT, "2023-06-01", "Your provider requires another version."],
          ["CROWKIS_MESSAGES_MAX_TOKENS", "Answer length limit sent when the request gives none, for the messages shape." + ENT, "4096", "Answers are cut short."],
          ["CROWKIS_REASONING_RECOMPOSE", "1 lets reasoning reuse (CREUSE) build answers from stored steps." + ENT, "off", "You use CTHINK and CREUSE."],
        ]}
      />

      <DocH2 id="licence">Licence</DocH2>
      <DocP>
        The public image <C>crowkis/crowkis</C> is the Free edition and a licence cannot turn on
        anything in it. These variables only matter on the separate Enterprise image. To talk
        about Enterprise, contact us at{" "}
        <a href="https://crowkis.com" className={link}>
          crowkis.com
        </a>
        .
      </DocP>
      <Vars
        rows={[
          ["CROWKIS_LICENSE_KEY", "The licence itself, as one line (or base64 of the file). When set, the licence file is ignored." + ENT, "", "Kubernetes secrets or .env files."],
          ["CROWKIS_LICENSE_PATH", "Where the licence file is read from." + ENT, "/etc/crowkis/license.json", "The file lives elsewhere."],
          ["CROWKIS_LICENCE_SERVER", "Address the licence check-in contacts. Must be https." + ENT, "https://licence.crowkis.com", "Only when told to by Crowkis."],
          ["CROWKIS_LICENSE_CHECK_URL", "Address crowkis license uses to check a licence's status." + ENT, "https://crowkis.com/api/v1/license/status", "Only when told to by Crowkis."],
        ]}
      />

      <DocH2 id="cli">Command line tools</DocH2>
      <DocP>These are read by the crowkis command line, not by the server.</DocP>
      <Vars
        rows={[
          ["CROWKIS_CONFIG_PATH", "The config file to use (see the config file section above).", "", "You keep the file somewhere Crowkis does not look."],
          ["CROWKIS_TENANT", "The tenant crowkis mcp works in. Required by crowkis mcp.", "", "Always, with crowkis mcp."],
          ["CROWKIS_USER", "Keeps crowkis mcp agent memory per user.", "", "Several users share one MCP setup."],
          ["CROWKIS_NO_AUTOSTART", "Stops the CLI from starting a local server when none is running.", "", "Scripts that must not start a server."],
          ["CROWKIS_NO_IMAGE", "Draws the start-up banner without the logo image.", "", "Your terminal shows the image badly."],
          ["CROWKIS_IMAGE", "Forces the logo image format: kitty or iterm.", "", "Your terminal supports images but is not detected."],
        ]}
      />

      <DocH2 id="removed">Removed in 0.5.2</DocH2>
      <DocNote>
        0.5.2 has no users, roles, per-user API keys or single sign-on. <C>CROWKIS_ADMIN_KEY</C>,{" "}
        <C>CROWKIS_ALLOW_UNAUTHENTICATED_ADMIN</C>, <C>CROWKIS_JWT_SECRET</C>, every{" "}
        <C>CROWKIS_OIDC_*</C> and <C>CROWKIS_SAML_*</C> variable, and <C>CROWKIS_API_KEY</C> are
        gone. Set <C>CROWKIS_AUTH_TOKEN</C> instead and remove the old ones; the server logs a
        warning once if it still finds <C>CROWKIS_ADMIN_KEY</C>. See{" "}
        <a href="/docs/security" className={link}>
          the security model
        </a>
        .
      </DocNote>

      <DocPager prev={["Commands", "/docs/commands"]} next={["Security model", "/docs/security"]} />
    </article>
  );
}
