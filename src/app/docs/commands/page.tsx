import { Metadata } from "next";
import type { ReactNode } from "react";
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
  title: "Crowkis command reference (0.5.2)",
  description:
    "Every command the Crowkis 0.5.2 server accepts: how to send one, worked examples with real replies, and which commands are Free or Enterprise.",
  alternates: { canonical: "/docs/commands" },
  openGraph: {
    title: "Crowkis command reference (0.5.2) | Crowkis docs",
    description:
      "Every command the Crowkis 0.5.2 server accepts: how to send one, worked examples with real replies, and which commands are Free or Enterprise.",
    url: "/docs/commands",
    type: "article",
  },
  keywords: [
    "semantic cache commands",
    "CSET CGET",
    "LLM cache Redis client",
    "agent memory commands",
    "Crowkis command reference",
    "redis-cli semantic cache",
    "cache LLM answers by meaning",
  ],
};

function C({ children }: { children: string }) {
  return <code className="inline">{children}</code>;
}

function H3({ children }: { children: string }) {
  return <h3 className="mt-8 font-display text-lg font-bold">{children}</h3>;
}

const FREE = "Free";
const ENT = "Enterprise";
const VOICE = "Voice add-on (Enterprise)";

type Row = [string, string, string, ReactNode];

function CommandTable({ rows }: { rows: Row[] }) {
  return (
    <DocTable
      head={["Command", "What it does", "Edition", "Main options"]}
      rows={rows.map(([name, what, edition, options]) => [
        <C key="n">{name}</C>,
        what,
        edition,
        options,
      ])}
    />
  );
}

function Opts({ list }: { list: string[] }) {
  return (
    <span className="flex flex-wrap gap-1">
      {list.map((o) => (
        <C key={o}>{o}</C>
      ))}
    </span>
  );
}

const link = "font-semibold text-crow underline underline-offset-2";

export default function CommandsPage() {
  return (
    <article>
      <DocTitle
        eyebrow="Reference"
        title="Commands"
        lead="A command is one short instruction you send to Crowkis, such as “store this answer” or “do you have an answer for this question?”. This page shows how to send one, walks through the five you will use first, then lists every command the 0.5.2 server accepts."
      />

      <DocH2 id="what-is-a-command">What a command is</DocH2>
      <DocP>
        Crowkis listens on port <C>6383</C> and speaks the Redis wire protocol, so it works with
        any Redis client: <C>redis-cli</C>, redis-py, ioredis, Lettuce and the rest. A command is
        a word followed by its arguments. In <C>SET greeting hello</C> the word is <C>SET</C> and
        the arguments are <C>greeting</C> and <C>hello</C>.
      </DocP>
      <DocP>
        Commands that start with <C>C</C>, such as <C>CSET</C> and <C>CGET</C>, are Crowkis
        commands. They store and find model answers by meaning, so a question asked in new words
        can still find the answer you stored. The other commands, such as <C>GET</C> and{" "}
        <C>SET</C>, behave as they do in Redis and store exactly the bytes you send.
      </DocP>
      <DocP>
        Put an argument that has spaces in quotes. Command words ignore case: <C>cget</C> and{" "}
        <C>CGET</C> are the same command.
      </DocP>

      <DocH2 id="send-a-command">How to send a command</DocH2>
      <DocP>
        Start Crowkis first (the{" "}
        <a href="/docs/quickstart" className={link}>
          quickstart
        </a>{" "}
        shows how). Then use any of the three ways below. They send the same command and get the
        same answer.
      </DocP>
      <DocP>From a terminal, with redis-cli:</DocP>
      <DocCode
        title="shell"
        code={`redis-cli -p 6383 CSET "What is the capital of France?" "The capital of France is Paris." EX 3600
# OK

redis-cli -p 6383 CGET "Which city is the capital of France?"
# "The capital of France is Paris."`}
      />
      <DocP>
        From Python, with the <C>crowkis</C> package (<C>pip install crowkis</C>).{" "}
        <C>execute</C> sends any command, one argument at a time:
      </DocP>
      <DocCode
        title="python"
        code={`from crowkis import Crowkis

ck = Crowkis(host="127.0.0.1", port=6383)

print(ck.execute("CSET", "What is the capital of France?",
                 "The capital of France is Paris.", "EX", "3600"))
# OK
hit = ck.execute("CGET", "Which city is the capital of France?")
print(hit["response"], hit["hit_type"])
# b'The capital of France is Paris.' b'vector'
print(ck.execute("CGET", "How tall is Mount Everest?"))
# None
print(ck.execute("SET", "greeting", "hello"))
# OK
print(ck.execute("GET", "greeting"))
# b'hello'`}
      />
      <DocP>
        From Node.js, with <C>@crowkis/client</C> (<C>npm install @crowkis/client</C>). Replies
        arrive as bytes; <C>String()</C> turns them into text:
      </DocP>
      <DocCode
        title="node"
        code={`import { CrowkisClient } from "@crowkis/client";

const ck = new CrowkisClient({ host: "127.0.0.1", port: 6383 });

console.log(await ck.execute("CSET", "What is the capital of France?",
  "The capital of France is Paris.", "EX", "3600"));
// OK
const hit = await ck.execute("CGET", "Which city is the capital of France?");
console.log(String(hit));
// The capital of France is Paris.
console.log(await ck.execute("CGET", "How tall is Mount Everest?"));
// null
console.log(String(await ck.execute("GET", "greeting")));
// hello
ck.close();`}
      />
      <DocNote>
        When the server has <C>CROWKIS_AUTH_TOKEN</C> set, send the token with each connection:{" "}
        <C>{"redis-cli -a <token>"}</C>, <C>{'Crowkis(..., auth_token="<token>")'}</C> in
        Python, or <C>{'new CrowkisClient({ authToken: "<token>" })'}</C> in Node. Without it, a
        command gets <C>NOAUTH Authentication required</C>.
      </DocNote>

      <DocH2 id="first-five">The five commands you will use first</DocH2>
      <DocP>
        We ran each example below on the 0.5.2 Docker image with redis-cli. The lines under each
        command are the real reply.
      </DocP>

      <H3>1. CSET: store an answer</H3>
      <DocP>
        <C>CSET question answer</C> stores the answer your model gave to a question.{" "}
        <C>EX 3600</C> keeps it for one hour (3,600 seconds). Crowkis checks that the answer fits
        the question before it stores it, and refuses an answer that has nothing to do with its
        question.
      </DocP>
      <DocCode
        title="redis-cli"
        code={`CSET "What is the capital of France?" "The capital of France is Paris." EX 3600
OK`}
      />
      <DocP>
        Crowkis refuses a misspelt option, and the reply lists the options <C>CSET</C> takes:
      </DocP>
      <DocCode
        title="redis-cli"
        code={`CSET "What is the capital of France?" "The capital of France is Paris." TENNANT acme
(error) ERR unknown option 'TENNANT': CSET takes EX, TENANT, MODEL, MODEL_VERSION, IMAGE, SEGMENT, TOKENS_IN, TOKENS_OUT, TOKENS_TOTAL and TEMPLATE`}
      />
      <DocP>
        Crowkis also does not store an answer that holds personal details (an email address, a
        phone number) the question does not name, because it could never safely serve that answer
        to anyone. The reply is a status, not an error, so your client does not throw:
      </DocP>
      <DocCode
        title="reply"
        code={`+NOTSTORED the answer holds personal details the question does not name, so it would never be served; send it with TEMPLATE and {slot} placeholders for those details to cache its shape`}
      />

      <H3>2. CGET: find an answer by meaning</H3>
      <DocP>
        <C>CGET question</C> looks for a stored answer to the same question, even when someone
        words it differently. On a match you get the answer. When nothing matches you get{" "}
        <C>(nil)</C>: ask your model, then store its answer with <C>CSET</C>.
      </DocP>
      <DocCode
        title="redis-cli"
        code={`CGET "Which city is the capital of France?"
"The capital of France is Paris."

CGET "How tall is Mount Everest?"
(nil)`}
      />

      <H3>3 and 4. SET and GET: a plain key and value</H3>
      <DocP>
        <C>SET</C> and <C>GET</C> work as in Redis. They match the key exactly, byte for byte,
        with no meaning matching. Use them for anything that is not a model answer, such as
        counters, flags and small settings.
      </DocP>
      <DocCode
        title="redis-cli"
        code={`SET greeting hello
OK

GET greeting
"hello"`}
      />

      <H3>5. CMEMSET and CMEMGET: give an agent memory</H3>
      <DocP>
        <C>CMEMSET agent fact</C> stores a fact an AI agent should remember. <C>USER</C> keeps
        each user&apos;s facts apart. <C>CMEMGET agent question</C> finds the facts that answer a
        question, each with a score from 0 to 1. Memory lives apart from the answer cache:{" "}
        <C>CGET</C> never returns a memory fact.
      </DocP>
      <DocCode
        title="redis-cli"
        code={`CMEMSET support-bot "The customer prefers email over phone calls." USER user-42
OK

CMEMGET support-bot "How does the customer like to be contacted?" USER user-42
1) 1) "The customer prefers email over phone calls."
   2) "0.9047"`}
      />

      <DocH2 id="editions">Free and Enterprise commands</DocH2>
      <DocP>
        Most commands are Free. The public Docker image, <C>crowkis/crowkis</C>, is the Free
        (Community) edition. It serves up to 3 tenants and 50,000 cached answers. A tenant is one
        customer or app whose cached answers Crowkis keeps apart from everyone else&apos;s. At the
        limit, Crowkis refuses new writes with a message and deletes nothing.
      </DocP>
      <DocP>
        On the Free image, a command marked Enterprise below changes nothing and replies with an
        error. This is the real reply from the 0.5.2 Free image:
      </DocP>
      <DocCode
        title="redis-cli"
        code={`CPINLIST
(error) ERR ENTERPRISE Pinned answers is an Enterprise feature. Install a licence: crowkis license install <file>, or set CROWKIS_LICENSE_KEY.`}
      />
      <DocNote>
        The reply mentions a licence, but the public image is Free only: a licence key cannot turn
        on anything in it. Enterprise is a separate licensed image. To talk about Enterprise,
        contact us at{" "}
        <a href="https://crowkis.com" className={link}>
          crowkis.com
        </a>
        .
      </DocNote>

      <DocH2 id="all-commands">Every command in 0.5.2</DocH2>
      <DocP>
        The 0.5.2 server answers 164 commands: <C>COMMAND COUNT</C> replies <C>164</C>, and{" "}
        <C>COMMAND LIST</C> names them. The tables group them by job; the last column lists the main
        options and subcommands. On a command that takes <C>TENANT t</C>, leaving it out uses the tenant named{" "}
        <C>default</C>.
      </DocP>

      <DocH2 id="semantic-cache">Semantic cache</DocH2>
      <DocP>Store model answers and find them by meaning.</DocP>
      <CommandTable
        rows={[
          ["CSET", "Store a model answer for a question.", FREE, <Opts key="o" list={["EX secs", "TENANT t", "MODEL m", "MODEL_VERSION v", "SEGMENT s", "TOKENS_IN n", "TOKENS_OUT n", "TOKENS_TOTAL n", "TEMPLATE"]} />],
          ["CGET", "Find a stored answer by meaning. Nil when there is none.", FREE, <Opts key="o" list={["THRESHOLD f", "TENANT t", "MODEL m", "MODEL_VERSION v", "SEGMENT s", "WITHCONFIDENCE", "WITHROUTE", "PARTS", "TEMPLATE"]} />],
          ["CSIM", "List the stored entries nearest to a question, with their similarity.", FREE, <Opts key="o" list={["K n", "TENANT t"]} />],
          ["CSCAN", "Walk through one tenant's cached entries, page by page. Start the cursor at 0.", FREE, <Opts key="o" list={["MATCH p", "COUNT n", "INTENT class", "TENANT t"]} />],
          ["CVECCOUNT", "Count the entries in the vector index.", FREE, "none"],
          ["CEMBED", "Turn text into a vector with the bundled model, on your own machine.", FREE, "none"],
          ["CFLAG", "Record a known wrong answer so your app can warn about it.", FREE, <Opts key="o" list={["REASON r", "TENANT t"]} />],
          ["CCHECKBAD", "Check whether a question matches an answer flagged as wrong.", FREE, <Opts key="o" list={["TENANT t", "THRESHOLD f"]} />],
          ["CWHYEVICT", "Explain the retention score of a stored entry.", FREE, <Opts key="o" list={["TENANT t"]} />],
          ["CDECISION", "Show what the decision engine concluded about a question. Read-only.", FREE, <Opts key="o" list={["TENANT t", "SEGMENT s"]} />],
          ["CROWKIS.STREAM", "Stream a large cached answer in chunks.", FREE, "none"],
          ["CFLUSH", "Delete one tenant's cached answers.", FREE, <Opts key="o" list={["TENANT t"]} />],
          ["CTHINK", "Store a chain-of-thought trace as reusable steps.", ENT, <Opts key="o" list={["TENANT t", "MODEL m", "MODEL_VERSION v"]} />],
          ["CREUSE", "Reuse stored steps when the same question comes back with different values.", ENT, <Opts key="o" list={["TENANT t", "MODEL m", "MODEL_VERSION v"]} />],
          ["CIMGGET", "Look up an answer by image and text (also CROWKIS.IMGGET). The IMAGE option on CSET and CGET is Enterprise too.", ENT, <Opts key="o" list={["IMAGE b64"]} />],
          ["CDEDUP", "Fold near-duplicate entries together.", ENT, "none"],
          ["CPIN", "Pin a human-approved answer that is served for any wording.", ENT, <Opts key="o" list={["BY who", "TENANT t"]} />],
          ["CPINGET", "Check whether a question matches a pinned answer.", ENT, <Opts key="o" list={["TENANT t", "THRESHOLD f"]} />],
          ["CPINLIST", "List pinned answers and who pinned them.", ENT, <Opts key="o" list={["TENANT t"]} />],
          ["CUNPIN", "Remove a pinned answer.", ENT, <Opts key="o" list={["TENANT t"]} />],
          ["CTOOLSET", "Cache a tool call result by tool name and exact arguments. The SDKs' basic audio cache (tool name crowkis.tts) is Free.", ENT, <Opts key="o" list={["EX secs", "TENANT t"]} />],
          ["CTOOLGET", "Read a cached tool result. Nil on a miss.", ENT, <Opts key="o" list={["TENANT t"]} />],
        ]}
      />

      <DocH2 id="freshness">Freshness and invalidation</DocH2>
      <DocP>Keep answers current and remove the ones that went out of date.</DocP>
      <CommandTable
        rows={[
          ["CSTALE", "Return an answer even after it expired, with a stale flag and its remaining time, so an agent can answer now and refresh later.", FREE, <Opts key="o" list={["TENANT t"]} />],
          ["CINVALIDATE", "Remove the answers that match a plain-English instruction. Shows what it would remove until you add COMMIT.", FREE, <Opts key="o" list={["TENANT t", "THRESHOLD f", "LIMIT n", "COMMIT"]} />],
          ["CNOTICE", "Tell the cache something changed (“we close at 3pm today”) so the answers it makes wrong stop being served.", FREE, <Opts key="o" list={["ADD text", "LIST", "CLEAR id", "EX secs", "PREVIEW", "TENANT t"]} />],
          ["CSOURCE", "Tie answers to a source document, then remove them all when the source changes.", ENT, <Opts key="o" list={["LINK", "PURGE", "LIST", "TENANT t"]} />],
        ]}
      />

      <DocH2 id="agent-memory">Agent memory</DocH2>
      <DocP>
        Long-term memory for agents, kept apart from the answer cache. Every <C>CMEM*</C> command
        also takes <C>TOPIC t</C> to keep facts in one topic.
      </DocP>
      <CommandTable
        rows={[
          ["CMEMSET", "Store a fact. A new fact that contradicts an older one on the same subject retires the old one.", FREE, <Opts key="o" list={["USER u", "EX secs", "TOPIC t"]} />],
          ["CMEMGET", "Recall the facts that answer a question; recent facts rank higher.", FREE, <Opts key="o" list={["USER u", "K n", "TOPIC t"]} />],
          ["CMEMEXTRACT", "Pull lasting facts out of a piece of conversation and store them, at most 64 per call.", FREE, <Opts key="o" list={["USER u", "EX secs"]} />],
          ["CMEMHISTORY", "Recall facts, including retired versions.", FREE, <Opts key="o" list={["USER u", "K n"]} />],
          ["CMEMASOF", "Recall what memory held at a past moment, given in milliseconds since 1970.", FREE, <Opts key="o" list={["USER u", "K n"]} />],
          ["CMEMFORGET", "Forget the facts that match a question, or all of one user's memory.", FREE, <Opts key="o" list={["USER u", "THRESHOLD f"]} />],
          ["CMEMLINK", "Store a link between two things as subject, relation, object.", FREE, <Opts key="o" list={["USER u"]} />],
          ["CMEMGRAPH", "Recall the links around one thing.", FREE, <Opts key="o" list={["USER u", "DEPTH d"]} />],
          ["CSESSION", "Keep the turns of one conversation and search them.", FREE, <Opts key="o" list={["ADD", "RECENT", "SEARCH", "N n", "K n", "EX secs"]} />],
        ]}
      />

      <DocH2 id="documents">Documents</DocH2>
      <CommandTable
        rows={[
          ["CDOC", "A small document store for retrieval: add documents, then search them by meaning.", ENT, <Opts key="o" list={["ADD", "SEARCH", "CHUNK n", "OVERLAP m", "META k=v", "FILTER k=v", "RERANK", "K n", "TENANT t"]} />],
        ]}
      />

      <DocH2 id="prompts-evals">Prompts and evals</DocH2>
      <CommandTable
        rows={[
          ["CPROMPT", "Keep versioned prompt templates: roll back, fill in {{variables}}, and split traffic between versions.", ENT, <Opts key="o" list={["SET", "GET", "LIST", "VERSIONS", "ROLLBACK", "RENDER", "DEL", "ABSET", "AB"]} />],
          ["CEVAL", "Score a model output with a built-in check (non_empty, json_valid, toxicity, pii_leak, injection_safe, answered, exact_match, contains, relevance), or run them all with SUITE.", ENT, <Opts key="o" list={["SUITE", "EXPECT t", "THRESHOLD f"]} />],
        ]}
      />

      <DocH2 id="guardrails">Guardrails and privacy</DocH2>
      <CommandTable
        rows={[
          ["CGUARD", "Check input text for prompt injection and jailbreak attempts.", ENT, "none"],
          ["COUTCHECK", "Check output text for leaked personal details, toxicity and, if asked, valid JSON.", ENT, <Opts key="o" list={["JSON"]} />],
          ["CPII", "Report the personal details found in writes, or erase one person's data everywhere (a preview until COMMIT).", FREE, <Opts key="o" list={["REPORT", "ERASE id", "TENANT t", "ALL", "COMMIT"]} />],
          ["CPUBLICFACT", "List values your business publishes, such as its address, so Crowkis does not redact them.", FREE, <Opts key="o" list={["ADD", "REMOVE", "LIST", "TENANT t"]} />],
        ]}
      />

      <DocH2 id="voice">Voice</DocH2>
      <DocP>
        The voice commands are an add-on to Enterprise. On the Free image they reply{" "}
        <C>ERR ENTERPRISE Voice is an add-on to Crowkis Enterprise.</C> followed by how to get
        it. The SDKs&apos; basic audio cache works on Free, through <C>CTOOLSET</C> with the tool
        name <C>crowkis.tts</C>.
      </DocP>
      <CommandTable
        rows={[
          ["CAUDIOSET", "Store a spoken answer as raw audio, keyed by the answer and everything that changes the sound.", VOICE, <Opts key="o" list={["EX secs", "MS ms", "TENANT t"]} />],
          ["CAUDIOGET", "Replay a stored clip byte for byte. Nil when that exact sound was never stored.", VOICE, <Opts key="o" list={["TENANT t"]} />],
          ["CVOICESTAT", "Add a voice bot's counts to the dashboard's Voice page.", VOICE, <Opts key="o" list={["TENANT t"]} />],
        ]}
      />

      <DocH2 id="operations">Operations and admin</DocH2>
      <CommandTable
        rows={[
          ["CINFO", "Crowkis status in sections: server, cache, savings, security, db and license.", FREE, <Opts key="o" list={["section"]} />],
          ["CSAVE", "Write a backup archive now and reply once it is on disk.", FREE, <Opts key="o" list={["dest"]} />],
          ["CBGSAVE", "Start a backup archive in the background.", FREE, <Opts key="o" list={["dest"]} />],
          ["CRELOAD", "Reload the licence file without dropping connections.", FREE, "none"],
          ["CBUDGET", "Set and read a tenant's daily and monthly spending limits.", ENT, <Opts key="o" list={["GET", "SET", "RESET", "ALERTS", "DAILY usd", "MONTHLY usd"]} />],
          ["CKEYLIMIT", "Set a tenant's requests-per-minute and tokens-per-minute limits.", ENT, <Opts key="o" list={["SET", "GET", "DEL", "RPM n", "TPM n"]} />],
          ["INFO", "Server information.", FREE, <Opts key="o" list={["section"]} />],
          ["STATS", "Storage engine numbers: memory table, levels, block cache.", FREE, "none"],
          ["DBSIZE", "Count the keys.", FREE, "none"],
          ["TIME", "Server time.", FREE, "none"],
          ["SAVE, BGSAVE, FLUSH", "Write memory to disk. They delete nothing.", FREE, "none"],
          ["LASTSAVE, BGREWRITEAOF", "LASTSAVE gives the time of the last save; BGREWRITEAOF is accepted so Redis clients keep working.", FREE, "none"],
          ["COMPACT", "Compact the on-disk storage now.", FREE, "none"],
          ["SWEEP", "Remove expired entries now.", FREE, "none"],
          ["FLUSHDB, FLUSHALL", "Delete every key of every tenant. Audited, and on disk before the reply.", FREE, <Opts key="o" list={["ASYNC", "SYNC"]} />],
          ["COMMAND", "Describe the commands the server answers.", FREE, <Opts key="o" list={["COUNT", "LIST", "DOCS", "GETKEYS"]} />],
          ["CONFIG", "CONFIG GET only. Other subcommands reply that Crowkis does not support them.", FREE, <Opts key="o" list={["GET"]} />],
          ["ACL", "WHOAMI, CAT and LIST only.", FREE, <Opts key="o" list={["WHOAMI", "CAT", "LIST"]} />],
          ["OBJECT, SLOWLOG, LATENCY, DEBUG, WAIT, LOLWUT", "Accepted so Redis clients and tools keep working.", FREE, "none"],
        ]}
      />

      <DocH2 id="key-value">Plain key-value (works as in Redis)</DocH2>
      <DocP>
        These commands work as in Redis, so existing Redis code keeps working. They store exactly
        the bytes you write. Number arguments are strict: a word where a number belongs is an
        error, never read as 0. All of them are Free.
      </DocP>
      <DocTable
        head={["Group", "Commands"]}
        rows={[
          ["Strings", <Opts key="o" list={["GET", "SET", "SETEX", "PSETEX", "SETNX", "GETSET", "GETDEL", "GETEX", "GETRANGE", "SETRANGE", "APPEND", "STRLEN", "SUBSTR", "MGET", "MSET", "MSETNX"]} />],
          ["Numbers", <Opts key="o" list={["INCR", "DECR", "INCRBY", "DECRBY", "INCRBYFLOAT"]} />],
          ["Hashes", <Opts key="o" list={["HSET", "HMSET", "HGET", "HGETALL", "HDEL", "HLEN", "HEXISTS", "HKEYS", "HVALS", "HMGET", "HINCRBY"]} />],
          ["Lists", <Opts key="o" list={["LPUSH", "RPUSH", "LPOP", "RPOP", "LRANGE", "LLEN", "LINDEX"]} />],
          ["Sets", <Opts key="o" list={["SADD", "SREM", "SMEMBERS", "SISMEMBER", "SCARD"]} />],
          ["Sorted sets", <Opts key="o" list={["ZADD", "ZREM", "ZSCORE", "ZCARD", "ZRANK", "ZRANGE"]} />],
          ["Streams", <Opts key="o" list={["XADD", "XLEN", "XRANGE", "XREAD", "XDEL"]} />],
          ["Keys", <Opts key="o" list={["DEL", "UNLINK", "EXISTS", "TYPE", "RENAME", "RENAMENX", "RANDOMKEY", "KEYS", "SCAN"]} />],
          ["Expiry", <Opts key="o" list={["TTL", "PTTL", "EXPIRE", "PEXPIRE", "EXPIREAT", "PEXPIREAT", "EXPIRETIME", "PEXPIRETIME", "PERSIST"]} />],
          ["Pub/Sub", <Opts key="o" list={["PUBLISH", "SUBSCRIBE", "PSUBSCRIBE", "UNSUBSCRIBE", "PUNSUBSCRIBE", "PUBSUB", "SPUBLISH", "SSUBSCRIBE", "SUNSUBSCRIBE"]} />],
        ]}
      />
      <DocP>
        <C>SET</C> takes <C>EX PX EXAT PXAT NX XX GET KEEPTTL</C>. <C>SCAN</C> needs a cursor:
        start at <C>0</C> and pass back the number each reply gives until it is <C>0</C> again.
        Pub/Sub messages reach subscribers on the same server only.
      </DocP>

      <DocH2 id="connection">Connection</DocH2>
      <DocTable
        head={["Command", "What it does"]}
        rows={[
          [<C key="c">PING</C>, "Check that the server answers. Replies PONG."],
          [<C key="c">ECHO</C>, "Send back the text you sent."],
          [<C key="c">HELLO</C>, "Choose protocol version 2 or 3. Reports the server version."],
          [<C key="c">AUTH</C>, "Send the server's CROWKIS_AUTH_TOKEN. On a server with no token set, AUTH with a password is an error, as in Redis."],
          [<C key="c">SELECT</C>, "Accepted so Redis clients keep working."],
          [<C key="c">RESET</C>, "Reset the connection's state."],
          [<C key="c">QUIT</C>, "Close the connection."],
          [<C key="c">CLIENT</C>, "SETNAME, GETNAME, ID and INFO work. Other subcommands reply that Crowkis does not support them."],
        ]}
      />
      <DocNote>
        Limits for every command: up to 1,048,576 arguments and 128 MiB in total. A question that
        Crowkis looks up by meaning can be up to 64 KiB. A tenant name is at most 64 characters
        and cannot contain <C>:</C>, <C>~</C> or <C>%</C>.
      </DocNote>

      <DocPager prev={["Docker deployment", "/docs/docker"]} next={["Configuration", "/docs/configuration"]} />
    </article>
  );
}
