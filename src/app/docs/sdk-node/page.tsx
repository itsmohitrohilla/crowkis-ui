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
  title: "Node.js SDK for Crowkis: cache LLM answers in Node",
  description:
    "Install @crowkis/client, connect from Node.js or TypeScript, cache model answers by meaning, add agent memory, and handle errors. Every example ran on Crowkis 0.5.2.",
  alternates: { canonical: "/docs/sdk-node" },
  openGraph: {
    title: "Node.js SDK for Crowkis: cache LLM answers in Node | Crowkis docs",
    description:
      "Install @crowkis/client, connect from Node.js or TypeScript, cache model answers by meaning, add agent memory, and handle errors. Every example ran on Crowkis 0.5.2.",
    url: "/docs/sdk-node",
    type: "article",
  },
  keywords: [
    "semantic cache node.js",
    "LLM cache typescript",
    "@crowkis/client",
    "cache OpenAI responses node",
    "agent memory javascript",
    "npm install @crowkis/client",
  ],
};

const ENT = "Enterprise";
const FREE = "Free";

const clientMethods: [string, string, string][] = [
  ["cached(fn, { ttl, threshold, tenant, model })", "Wraps an async function. Returns the stored answer, or runs the function and stores what it returns.", FREE],
  ["ask(prompt, compute, { ttl })", "The stored answer, or compute(prompt), stored and returned.", FREE],
  ["getOrCompute(query, fn, { ttl })", "The same as ask().", FREE],
  ["lookup(prompt)", "A CacheHit (text, similarity, confidence, ttlRemaining, hitType) or null.", FREE],
  ["store(prompt, answer, { ttl })", "Stores an answer. Use cset() if you want the reason when it is not kept.", FREE],
  ["similar(prompt, { k })", "The k stored questions nearest in meaning, with their similarity.", FREE],
  ["embed(text) / cembed(text)", "The embedding vector the server makes for a text.", FREE],
  ["flush({ tenant }) / cflush({ tenant })", "Removes one tenant's cached answers; returns how many.", FREE],
  ["cset(query, response, { ttl, tenant, model, template, segment })", "Stores an answer. Resolves to undefined when stored, or to the server's reason when it did not keep it.", FREE],
  ["cget(query, { threshold, tenant, model })", "The stored answer as a Buffer, or null.", FREE],
  ["cgetHit(query, options)", "Like cget(), but resolves to the full CacheHit.", FREE],
  ["csim(query, { k })", "Nearest stored entries with their similarity.", FREE],
  ["cvecCount()", "How many vectors the index holds.", FREE],
  ["cstale(query)", "The cached answer even past its lifetime, marked stale.", FREE],
  ["cwhyevict(query)", "Explains the score that decides when an entry is evicted.", FREE],
  ["cinvalidate(instruction, { commit })", "Removes answers that match a plain-English instruction. Preview unless commit is true.", FREE],
  ["cdecision(query)", "What the server's decision engine concluded about a question.", FREE],
  ["cnoticeAdd(text, { lasts }) / cnoticeList() / cnoticeClear(id)", "Tell the cache something changed. Keeping a notice active needs the decision engine.", FREE],
  ["cmemset / cmemget / cmemextract", "Store a fact, recall facts by meaning, pull facts out of a conversation.", FREE],
  ["cmemhistory / cmemasof / cmemforget", "Recall with old versions, recall as of a time, forget facts.", FREE],
  ["cmemlink / cmemgraph", "Store a subject, relation, object link; walk the links around an entity.", FREE],
  ["csessionAdd / csessionRecent / csessionSearch", "A short conversation log per session, with search.", FREE],
  ["cflag(query, badAnswer) / ccheckbad(query)", "Record a known bad answer; check whether a question matches one.", FREE],
  ["cscan(cursor, { match, count })", "Page through one tenant's cache keys.", FREE],
  ["cpiiReport(tenant) / cpiiErase(identifier, tenant, { commit })", "Report of redacted personal data; erase every entry naming someone (preview unless commit is true).", FREE],
  ["cinfo(section) / stats() / sweep() / compact()", "Server info, storage counters, remove expired keys now, compact storage.", FREE],
  ["csave(dest) / cbgsave(dest) / creload()", "Snapshot to a file in the backup folder (now or in the background); reload the licence file.", FREE],
  ["ping() / get() / set() / execute()", "Plain commands: ping, key get and set, any raw command.", FREE],
  ["connect() / close()", "Open the connection now; close it.", FREE],
  ["cpin / cpinget / cpinlist / cunpin", "Approved answers that are served word for word.", ENT],
  ["ctoolset / ctoolget", "Cache a tool result by tool name and exact arguments.", ENT],
  ["cdocAdd / cdocSearch", "A small document store with search by meaning.", ENT],
  ["creuse / cthink", "Store a reasoning trace and reuse its steps for the same question with new values.", ENT],
  ["cguard / coutcheck", "Safety checks on input and output text.", ENT],
  ["ceval", "Run an evaluator on a question and answer.", ENT],
  ["cpromptSet / Get / List / Versions / Del / Rollback / Render / Ab / Abset", "Versioned prompt templates with A/B splits.", ENT],
  ["csourceLink / csourcePurge / csourceList", "Tie answers to a source and remove them when it changes.", ENT],
  ["cbudgetGet / Set / Reset / Alerts", "Per-tenant spend budgets.", ENT],
  ["ckeylimitSet / Get / Del", "Per-tenant request and token limits.", ENT],
  ["cdedup", "Find near-duplicate entries.", ENT],
  ["cimgget", "Look up by image.", ENT],
  ["caudioset / caudioget / cvoicestat", "Stored speech clips and voice counts (Voice add-on).", ENT],
];

const otherExports: [string, string, string][] = [
  ["CrowkisMemory", "@crowkis/client/memory", "remember, recall, extract, history, forget, link, graph."],
  ["CrowkisCache", "@crowkis/client/langchain", "Cache for LangChain.js models."],
  ["Agent", "@crowkis/client/agent", "remember, recall, history, forget, link, graph, tool, ask, learn, explain, announce, decides, speak, routeStats, toolStats, audioStats, close."],
  ["VoiceSession, warmFromCalls", "@crowkis/client/voice", "answer, decide, cancel, setValues, registerFiller, registerFillers, recordPrivateTurn, injections, stats, reportStats."],
  ["CrowkisAdmin", "@crowkis/client", "HTTP management API: health, getStats, updateThreshold, registerWebhook, invalidateSource, flushTenant, cacheEntries, and model-migration helpers."],
  ["CrowkisGrpcClient", "@crowkis/client", "gRPC client; needs the optional @grpc/grpc-js and @grpc/proto-loader packages."],
  ["Chat, CallSession, RealtimeGate", "@crowkis/client", "Chat apps, call handling and realtime voice. Load them with require(), or with a default import in ES modules."],
  ["CrowkisError", "@crowkis/client", "The error the client throws for server errors and timeouts."],
];

const untyped =
  "cpin, cpinget, cpinlist, cunpin, ctoolset, ctoolget, cdocAdd, cdocSearch, creuse, cthink, cguard, coutcheck, ceval, cpromptSet, cpromptGet, cpromptList, cpromptVersions, csourceLink, csourcePurge, csourceList, cbudgetGet, cbudgetSet, cbudgetAlerts, cdedup, ckeylimitSet, ckeylimitGet, ckeylimitDel, cflag, ccheckbad, cstale, cwhyevict, cinvalidate, csessionAdd, csessionRecent, csessionSearch, cembed, cinfo, cpiiReport, cpiiErase, csave, cbgsave, creload, compact";

export default function NodeSdkPage() {
  return (
    <article>
      <DocTitle
        eyebrow="SDKs"
        title="Node.js and TypeScript SDK"
        lead="Keep the answers your model already gave and reuse them when a new question means the same thing. You wrap the model call you already make; Crowkis returns a stored answer when it has one, so you do not pay for the same answer twice."
      />

      <DocH2 id="install">Install</DocH2>
      <DocP>
        The package is <code className="inline">@crowkis/client</code>. It needs Node.js 18 or newer,
        has no runtime dependencies, and includes TypeScript typings.
      </DocP>
      <DocCode title="shell" code={`npm install @crowkis/client`} />
      <DocP>
        The SDK talks to a Crowkis server. If you do not have one running yet, start one with Docker.
        This one is reachable from your own machine only:
      </DocP>
      <DocCode
        title="shell"
        code={`docker run -d --name crowkis -p 127.0.0.1:6383:6383 -p 127.0.0.1:6384:6384 \\
  -e CROWKIS_PROTECTED_MODE=off -e CROWKIS_MANAGEMENT_BIND_HOST=0.0.0.0 \\
  -v crowkis-data:/data crowkis/crowkis:latest`}
      />
      <DocP>
        Port <code className="inline">6383</code> is the cache. Port <code className="inline">6384</code>{" "}
        is the dashboard and the management API. The examples below are ES modules: save them as{" "}
        <code className="inline">.mjs</code> files, or set <code className="inline">&quot;type&quot;: &quot;module&quot;</code>{" "}
        in your <code className="inline">package.json</code>.
      </DocP>

      <DocH2 id="connect">Connect</DocH2>
      <DocCode
        title="javascript"
        code={`import { CrowkisClient } from "@crowkis/client";

const client = new CrowkisClient({ host: "127.0.0.1", port: 6383, tenant: "my-app", model: "gpt-4o-mini" });
console.log(await client.ping());
// true
client.close();`}
      />
      <DocP>
        <code className="inline">Crowkis</code> is a short name for the same class. Host and port default
        to <code className="inline">127.0.0.1</code> and <code className="inline">6383</code>. The client
        opens one connection and keeps it; call <code className="inline">close()</code> when your app
        shuts down. If your server sets <code className="inline">CROWKIS_AUTH_TOKEN</code>, pass it as{" "}
        <code className="inline">token</code> (see{" "}
        <a href="#auth" className="font-semibold text-crow underline underline-offset-2">
          Authentication
        </a>
        ).
      </DocP>

      <DocH2 id="imports">Where each class lives</DocH2>
      <DocP>
        The package is CommonJS with an <code className="inline">exports</code> map. In an ES module,
        named imports from the main entry work for <code className="inline">Crowkis</code>,{" "}
        <code className="inline">CrowkisClient</code>, <code className="inline">CrowkisAdmin</code>,{" "}
        <code className="inline">CrowkisError</code> and <code className="inline">CrowkisGrpcClient</code>.
        Import the others from their own entry:
      </DocP>
      <DocCode
        title="javascript"
        code={`import { Crowkis, CrowkisClient, CrowkisAdmin, CrowkisError } from "@crowkis/client";
import { CrowkisMemory } from "@crowkis/client/memory";
import { CrowkisCache } from "@crowkis/client/langchain";
import { Agent } from "@crowkis/client/agent";
import { VoiceSession, warmFromCalls } from "@crowkis/client/voice";`}
      />
      <DocNote>
        <code className="inline">import {"{ Agent }"} from &quot;@crowkis/client&quot;</code> fails in an ES
        module in 0.5.2; use the entries above. With <code className="inline">require()</code> every class
        is available from <code className="inline">&quot;@crowkis/client&quot;</code>. The exports map
        has no <code className="inline">@crowkis/client/package.json</code> entry, so to read the version
        use <code className="inline">npm ls @crowkis/client</code>.
      </DocNote>

      <DocH2 id="cached">Cache a model call</DocH2>
      <DocP>
        This is the easiest way in. <code className="inline">cache.cached()</code> wraps any async
        function whose first argument is the question. The first time, your function runs and Crowkis
        stores the answer. When a later question means the same thing, even in other words, Crowkis
        returns the stored answer and your function does not run.
      </DocP>
      <DocCode
        title="javascript"
        code={`import { Crowkis } from "@crowkis/client";

const cache = new Crowkis({ tenant: "my-app" });

async function myModel(prompt) {
  // Your real model call goes here: OpenAI, Anthropic, a local model.
  console.log("  (model called)");
  return "Refunds take 5 to 7 business days after we receive the item.";
}

const answer = cache.cached(myModel, { ttl: 3600 });

console.log(await answer("How long do refunds take?"));
//   (model called)
// Refunds take 5 to 7 business days after we receive the item.

console.log(await answer("What's the refund timeline?"));
// Refunds take 5 to 7 business days after we receive the item.
// No "(model called)": Crowkis served the stored answer.
cache.close();`}
      />
      <DocP>
        Prefer a plain call? <code className="inline">ask</code> does the same thing:
      </DocP>
      <DocCode
        title="javascript"
        code={`import { Crowkis } from "@crowkis/client";

const cache = new Crowkis({ tenant: "my-app" });

const text = await cache.ask(
  "Do you ship to Canada?",
  async () => "Yes, we ship to Canada. Delivery takes 4 to 8 business days.",
  { ttl: 3600 },
);
console.log(text);
// Yes, we ship to Canada. Delivery takes 4 to 8 business days.
cache.close();`}
      />

      <DocH2 id="cset-cget">Store and read answers yourself: cset and cget</DocH2>
      <DocP>
        <code className="inline">cset</code> stores an answer for a question.{" "}
        <code className="inline">cget</code> looks a question up by meaning and resolves to the stored
        answer as a <code className="inline">Buffer</code>, or <code className="inline">null</code> on a
        miss.
      </DocP>
      <DocCode
        title="javascript"
        code={`import { CrowkisClient } from "@crowkis/client";

const client = new CrowkisClient({ tenant: "my-app" });

const reason = await client.cset(
  "How do I reset my password?",
  "Open Settings, choose Security, then click Reset password.",
  { ttl: 3600 },
);
console.log(reason);
// undefined  (undefined means Crowkis stored the answer)

console.log(String(await client.cget("I forgot my password, how can I reset it?")));
// Open Settings, choose Security, then click Reset password.

console.log(await client.cget("What is the weather in Paris?"));
// null  (nothing close enough in meaning, so this is a miss)
client.close();`}
      />
      <DocP>
        Sometimes the server accepts the call but chooses not to keep the answer. Then{" "}
        <code className="inline">cset</code> resolves to the server&apos;s reason, and Node prints a{" "}
        <code className="inline">CrowkisWarning</code> once per reason. The most common one: the answer
        holds personal details that the question does not name, so it could reach the wrong person.
      </DocP>
      <DocCode
        title="javascript"
        code={`import { CrowkisClient } from "@crowkis/client";

const client = new CrowkisClient({ tenant: "my-app" });

const reason = await client.cset(
  "Who should I contact about a refund?",
  "Email Priya Sharma at priya.sharma@example.com and she will help.",
);
console.log(reason);
// the answer holds personal details the question does not name, so it would
// never be served; send it with TEMPLATE and {slot} placeholders for those
// details to cache its shape
client.close();`}
      />
      <DocNote>
        Some writes are refused outright and throw <code className="inline">CrowkisError</code> instead:
        an answer that does not fit its question, or a question about the asker&apos;s own records
        (&quot;what is my order status?&quot;). The error text says what to do, for example to send the
        answer with <code className="inline">template: true</code> and{" "}
        <code className="inline">{"{slot}"}</code> placeholders.
      </DocNote>
      <DocP>
        Want to know how close the match was? <code className="inline">lookup</code> resolves to a{" "}
        <code className="inline">CacheHit</code> with the details:
      </DocP>
      <DocCode
        title="javascript"
        code={`import { Crowkis } from "@crowkis/client";

const cache = new Crowkis({ tenant: "my-app" });

const hit = await cache.lookup("how can I reset my password");
if (hit) {
  console.log(hit.text);
  console.log(hit.similarity.toFixed(2), hit.confidence.toFixed(2), hit.hitType, hit.ttlRemaining);
} else {
  console.log("miss");
}
// Open Settings, choose Security, then click Reset password.
// 0.98 0.98 vector 3600
cache.close();`}
      />

      <DocH2 id="tenants-models">Tenants and models keep answers apart</DocH2>
      <DocP>
        A tenant is one customer or app whose cached answers are kept apart from everyone
        else&apos;s. Crowkis never serves one tenant&apos;s answer to another tenant, however close the
        question is.
      </DocP>
      <DocCode
        title="javascript"
        code={`import { CrowkisClient } from "@crowkis/client";

const shopA = new CrowkisClient({ tenant: "my-app" });
const shopB = new CrowkisClient({ tenant: "other-app" });

await shopA.cset("What are your opening hours?", "We are open 9am to 6pm, Monday to Saturday.");

console.log(String(await shopA.cget("When are you open?")));
// We are open 9am to 6pm, Monday to Saturday.
console.log(await shopB.cget("When are you open?"));
// null  (other-app never sees my-app's answers)
shopA.close();
shopB.close();`}
      />
      <DocP>
        The model works the same way. An answer stored for a small, cheap model is not served when you
        ask for a larger one. This works when both the write and the read name a model. An answer
        stored with no model can be served to any model, so if you use more than one model, set{" "}
        <code className="inline">model</code> on every call or once on the client.
      </DocP>
      <DocCode
        title="javascript"
        code={`import { CrowkisClient } from "@crowkis/client";

const client = new CrowkisClient({ tenant: "my-app" });

await client.cset(
  "Which payment methods do you accept?",
  "We accept credit cards, debit cards and bank transfer.",
  { model: "gpt-4o-mini" },
);

console.log(String(await client.cget("Which payment methods do you accept?", { model: "gpt-4o-mini" })));
// We accept credit cards, debit cards and bank transfer.
console.log(await client.cget("Which payment methods do you accept?", { model: "gpt-4o" }));
// null  (an answer from one model is never served for another)
client.close();`}
      />
      <DocNote>
        The Free edition holds up to 3 tenants and 50,000 cached answers. At the limit, Crowkis refuses
        new writes with a message and deletes nothing.
      </DocNote>

      <DocH2 id="ttl">How long an answer lives (TTL)</DocH2>
      <DocP>
        <code className="inline">ttl</code> is the number of seconds Crowkis keeps serving an answer.
        Leave it out (or pass <code className="inline">0</code>) and the server picks a lifetime that
        suits that kind of question.
      </DocP>
      <DocCode
        title="javascript"
        code={`import { Crowkis } from "@crowkis/client";

const cache = new Crowkis({ tenant: "my-app" });

await cache.store("Is the summer sale still on?", "Yes, the summer sale runs until the end of August.", { ttl: 60 });
console.log((await cache.lookup("Is the summer sale still on?")).ttlRemaining);
// 60  (seconds left; after that Crowkis stops serving it)
cache.close();`}
      />

      <DocH2 id="memory">Agent memory</DocH2>
      <DocP>
        Memory lets an agent remember facts about a user between conversations, and find them again by
        meaning. Facts are kept per agent and per user, and they survive a server restart.
      </DocP>
      <DocCode
        title="javascript"
        code={`import { CrowkisMemory } from "@crowkis/client/memory";

const mem = new CrowkisMemory("support-bot", { user: "alice", tenant: "my-app" });
await mem.remember("Alice prefers email over phone");
await mem.remember("Alice's plan renews in March");

const facts = await mem.recall("how should I contact Alice?", { k: 1 });
console.log(facts.map(([fact, score]) => \`\${fact} (\${score})\`));
// [ 'Alice prefers email over phone (0.9030)' ]

const bob = new CrowkisMemory("support-bot", { user: "bob", tenant: "my-app" });
console.log(await bob.recall("how should I contact Alice?"));
// []  (Bob's memory is separate from Alice's)
mem.client.close();
bob.client.close();`}
      />
      <DocP>
        Each fact comes back as a pair of Buffers: the fact and how close it is.{" "}
        <code className="inline">extract</code> pulls facts out of a conversation,{" "}
        <code className="inline">history</code> includes old versions, and{" "}
        <code className="inline">link</code> and <code className="inline">graph</code> store links
        between things.
      </DocP>

      <DocH2 id="langchain">LangChain.js</DocH2>
      <DocP>
        Pass a <code className="inline">CrowkisCache</code> as the <code className="inline">cache</code>{" "}
        option of a LangChain.js text model:
      </DocP>
      <DocCode
        title="javascript"
        code={`import { CrowkisCache } from "@crowkis/client/langchain";

const cache = new CrowkisCache({ tenant: "my-app", ttl: 3600 });
// const llm = new OpenAI({ cache });`}
      />
      <DocP>
        A full, tested example and its limits are on the{" "}
        <a href="/docs/frameworks#langchain-js" className="font-semibold text-crow underline underline-offset-2">
          frameworks page
        </a>
        .
      </DocP>

      <DocH2 id="errors">Errors</DocH2>
      <DocP>
        When the server answers with an error, or a reply takes too long, the client throws{" "}
        <code className="inline">CrowkisError</code> with the server&apos;s own text. Commands that need
        the Enterprise edition answer <code className="inline">ERR ENTERPRISE</code> on the Free edition.
        When the server cannot be reached at all, you get Node&apos;s own network error, with a{" "}
        <code className="inline">code</code> such as <code className="inline">ECONNREFUSED</code>.
      </DocP>
      <DocCode
        title="javascript"
        code={`import { CrowkisClient, CrowkisError } from "@crowkis/client";

const client = new CrowkisClient({ tenant: "my-app" });
try {
  await client.cpin("What are your opening hours?", "We are open 9am to 6pm.");
} catch (error) {
  console.log(error instanceof CrowkisError, error.message);
}
// true ERR ENTERPRISE Pinned answers is an Enterprise feature. ...
client.close();

const down = new CrowkisClient({ port: 6999, maxRetries: 1, timeoutMs: 2000 });
try {
  await down.cget("anything");
} catch (error) {
  console.log(error.code);
}
// ECONNREFUSED`}
      />

      <DocH2 id="timeouts">Timeouts and retries</DocH2>
      <DocP>
        The client retries network failures (refused, reset or timed-out connections) with a growing
        pause, and waits and retries when the server answers <code className="inline">BUSY</code>. It
        does not retry a command the server refused. Defaults: <code className="inline">timeoutMs: 5000</code>,{" "}
        <code className="inline">maxRetries: 2</code>, <code className="inline">backoffBaseMs: 100</code>.
      </DocP>
      <DocP>
        The Node client has no fail-soft switch. A cache should never take your app down, so catch the
        error and call your model directly:
      </DocP>
      <DocCode
        title="javascript"
        code={`import { Crowkis } from "@crowkis/client";

const cache = new Crowkis({
  tenant: "my-app",
  timeoutMs: 2000,      // how long to wait for a connection or a reply
  maxRetries: 2,        // tries again on a network failure, with a growing pause
  backoffBaseMs: 100,   // first pause, in milliseconds
});

async function answerSafely(prompt, model) {
  try {
    return await cache.ask(prompt, model, { ttl: 3600 });
  } catch (error) {
    console.log("cache unavailable:", error.message || error.code);
    return model(prompt); // the cache is down: still answer, just without it
  }
}

console.log(await answerSafely("How fast does support reply?", async () => "Our support team answers within one business day."));
// Our support team answers within one business day.
cache.close();`}
      />

      <DocH2 id="voice">Voice agents</DocH2>
      <DocP>
        <code className="inline">VoiceSession</code> decides, turn by turn, whether a caller can be
        answered from the cache or needs the model. The privacy rule: an answer about one caller&apos;s
        own records is never stored for, or spoken to, another caller.
      </DocP>
      <DocCode
        title="javascript"
        code={`import { Agent } from "@crowkis/client/agent";
import { VoiceSession } from "@crowkis/client/voice";

const agent = new Agent("support-line", { tenant: "my-app" });
const session = new VoiceSession(agent, { voice: "my-voice" });

// Called only when the cache cannot answer, with the messages Crowkis chose.
const myModel = async (messages) => "We are open from 8am to 8pm every day.";

const first = await session.answer("What time do you open on Sundays?", myModel);
console.log(first.action, first.stored, first.text);
// infer true We are open from 8am to 8pm every day.

const second = await session.answer("What time do you open on Sundays?", myModel);
console.log(second.action, second.text);
// serve We are open from 8am to 8pm every day.   (spoken from the cache, no model call)

const mine = await session.answer("What is the balance on my account?", myModel);
console.log(mine.stored, mine.notStored);
// false about this caller, with no declared value to make a shared answer shape from
await agent.close();`}
      />
      <DocP>
        <code className="inline">action</code> is <code className="inline">&quot;serve&quot;</code> when
        the answer came from the cache and <code className="inline">&quot;infer&quot;</code> when the
        model answered. When an answer was not stored, <code className="inline">notStored</code> says
        why. Stored speech clips and the voice counts on the dashboard belong to the Voice add-on for
        Enterprise.
      </DocP>

      <DocH2 id="auth">Authentication</DocH2>
      <DocP>
        A Crowkis server has one secret, <code className="inline">CROWKIS_AUTH_TOKEN</code>. It protects
        cache commands and management writes. The dashboard and read-only requests need nothing. There
        are no users, roles or per-user keys. Keep the token out of your code, for example in an
        environment variable:
      </DocP>
      <DocCode
        title="javascript"
        code={`import { Crowkis, CrowkisAdmin } from "@crowkis/client";

const token = process.env.CROWKIS_AUTH_TOKEN;

const cache = new Crowkis({ host: "127.0.0.1", port: 6383, tenant: "my-app", token });
const admin = new CrowkisAdmin({ baseUrl: "http://127.0.0.1:6384", token });

console.log(await cache.ping());
// true
cache.close();`}
      />

      <DocH2 id="admin">Management API: CrowkisAdmin</DocH2>
      <DocP>
        <code className="inline">CrowkisAdmin</code> talks to the HTTP management API on port{" "}
        <code className="inline">6384</code>. Health and statistics need no token.
      </DocP>
      <DocCode
        title="javascript"
        code={`import { CrowkisAdmin } from "@crowkis/client";

const admin = new CrowkisAdmin({ baseUrl: "http://127.0.0.1:6384" });

console.log((await admin.health()).status);
// ok
const stats = await admin.getStats();
console.log(Object.keys(stats).slice(0, 5));
// [ 'budgets', 'evals', 'global', 'license', 'models' ]`}
      />
      <DocP>
        Writes such as <code className="inline">flushTenant</code>,{" "}
        <code className="inline">registerWebhook</code> and{" "}
        <code className="inline">invalidateSource</code> need <code className="inline">token</code>. On
        a server with no <code className="inline">CROWKIS_AUTH_TOKEN</code>,{" "}
        <code className="inline">cacheEntries</code> is refused too, because it shows stored answers.
      </DocP>

      <DocH2 id="reference">Method reference</DocH2>
      <DocP>
        Every public method of <code className="inline">CrowkisClient</code> (also called{" "}
        <code className="inline">Crowkis</code>). All of them return promises. Methods marked Enterprise
        answer <code className="inline">ERR ENTERPRISE</code> on the Free edition.
      </DocP>
      <DocTable
        head={["Method", "What it does", "Edition"]}
        rows={clientMethods.map(([m, d, e]) => [
          <code key="m" className="inline">
            {m}
          </code>,
          d,
          e,
        ])}
      />
      <DocNote>
        For TypeScript: in 0.5.2, <code className="inline">index.d.ts</code> does not yet declare{" "}
        <code className="inline">maxRetries</code> and <code className="inline">backoffBaseMs</code>, nor
        these methods, which work at runtime: {untyped}. Memory methods are typed as returning{" "}
        <code className="inline">unknown</code>, so cast the result before you read it.
      </DocNote>
      <DocP>The other classes the package exports, and where to import them from:</DocP>
      <DocTable
        head={["Export", "Import from", "Main methods"]}
        rows={otherExports.map(([c, from, d]) => [
          <code key="c" className="inline">
            {c}
          </code>,
          <code key="f" className="inline">
            {from}
          </code>,
          d,
        ])}
      />

      <DocPager prev={["Python SDK", "/docs/sdk-python"]} next={["Frameworks", "/docs/frameworks"]} />
    </article>
  );
}
