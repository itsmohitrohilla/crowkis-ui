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
  title: "Python SDK for Crowkis: cache LLM answers in Python",
  description:
    "Install the Crowkis Python SDK, connect to your server, cache model answers by meaning, add agent memory, and handle errors. Every example ran on Crowkis 0.5.2.",
  alternates: { canonical: "/docs/sdk-python" },
  openGraph: {
    title: "Python SDK for Crowkis: cache LLM answers in Python | Crowkis docs",
    description:
      "Install the Crowkis Python SDK, connect to your server, cache model answers by meaning, add agent memory, and handle errors. Every example ran on Crowkis 0.5.2.",
    url: "/docs/sdk-python",
    type: "article",
  },
  keywords: [
    "semantic cache python",
    "LLM cache python",
    "crowkis python sdk",
    "cache OpenAI responses python",
    "agent memory python",
    "pip install crowkis",
  ],
};

const ENT = "Enterprise";
const FREE = "Free";

const clientMethods: [string, string, string][] = [
  ["cached(ttl=, threshold=, tenant=, model=)", "Decorator. Returns the stored answer, or runs your function and stores what it returns.", FREE],
  ["ask(prompt, compute, ttl=)", "The stored answer, or compute(prompt), stored and returned.", FREE],
  ["get_or_compute(query, fn, ttl=)", "The same as ask().", FREE],
  ["lookup(prompt)", "A CacheHit (text, similarity, confidence, ttl_remaining) or None.", FREE],
  ["store(prompt, answer, ttl=)", "Stores an answer. Use cset() if you want the reason when it is not kept.", FREE],
  ["similar(prompt, k=10)", "The k stored questions nearest in meaning, with their similarity.", FREE],
  ["embed(text)", "The embedding vector the server makes for a text.", FREE],
  ["flush(tenant=)", "Removes one tenant's cached answers; returns how many.", FREE],
  ["cset(query, response, ttl=, tenant=, model=, template=, segment=)", "Stores an answer. Returns None when stored, or the server's reason when it did not keep it.", FREE],
  ["cget(query, threshold=, tenant=, model=)", "The stored answer as bytes, or None.", FREE],
  ["cget_hit(query, ...)", "Like cget(), but returns the full CacheHit.", FREE],
  ["csim(query, k=)", "Nearest stored entries with their similarity.", FREE],
  ["cembed(text)", "Embedding vector for a text, made by the server's bundled model.", FREE],
  ["cveccount()", "How many vectors the index holds.", FREE],
  ["cflush(tenant=)", "Same as flush().", FREE],
  ["cstale(query)", "The cached answer even past its lifetime, marked stale, so you can refresh it in the background.", FREE],
  ["cwhyevict(query)", "Explains the score that decides when an entry is evicted.", FREE],
  ["cinvalidate(instruction, commit=False)", "Removes answers that match a plain-English instruction. Shows a preview unless commit=True.", FREE],
  ["cdecision(query)", "What the server's decision engine concluded about a question.", FREE],
  ["cnotice_add(text, lasts=) / cnotice_list() / cnotice_clear(id)", "Tell the cache something changed. Keeping a notice active needs the decision engine.", FREE],
  ["cmemset / cmemget / cmemextract", "Store a fact, recall facts by meaning, pull facts out of a conversation.", FREE],
  ["cmemhistory / cmemasof / cmemforget", "Recall with old versions, recall as of a time, forget facts.", FREE],
  ["cmemlink / cmemgraph", "Store a subject, relation, object link; walk the links around an entity.", FREE],
  ["csession_add / csession_recent / csession_search", "A short conversation log per session, with search.", FREE],
  ["cflag(query, bad_answer) / ccheckbad(query)", "Record a known bad answer; check whether a question matches one.", FREE],
  ["cscan(cursor)", "Page through one tenant's cache keys.", FREE],
  ["cpii_report() / cpii_erase(identifier, commit=)", "Report of redacted personal data; erase every entry naming someone (preview unless commit=True).", FREE],
  ["cinfo(section=) / stats() / sweep() / compact()", "Server info, storage counters, remove expired keys now, compact storage.", FREE],
  ["csave(dest) / cbgsave(dest) / creload()", "Snapshot to a file in the backup folder (now or in the background); reload the licence file.", FREE],
  ["ping() / get() / set() / execute() / pipeline()", "Plain commands: ping, key get and set, any raw command, several commands at once.", FREE],
  ["connect() / close()", "Open a connection now; close all pooled connections.", FREE],
  ["scoped_tenant() / scoped_model() / scoped_user()", "The tenant, model or user a call would use.", FREE],
  ["cpin / cpinget / cpinlist / cunpin", "Approved answers that are served word for word.", ENT],
  ["ctoolset / ctoolget", "Cache a tool result by tool name and exact arguments.", ENT],
  ["cdoc_add / cdoc_search", "A small document store with search by meaning.", ENT],
  ["creuse / cthink", "Store a reasoning trace and reuse its steps for the same question with new values.", ENT],
  ["cguard / coutcheck", "Safety checks on input and output text.", ENT],
  ["ceval", "Run an evaluator on a question and answer.", ENT],
  ["cprompt_set / get / list / versions / del / rollback / render / ab / abset", "Versioned prompt templates with A/B splits.", ENT],
  ["csource_link / csource_purge / csource_list", "Tie answers to a source and remove them when it changes.", ENT],
  ["cbudget_get / set / reset / alerts", "Per-tenant spend budgets.", ENT],
  ["ckeylimit_set / get / del", "Per-tenant request and token limits.", ENT],
  ["cdedup", "Find near-duplicate entries.", ENT],
  ["cimgget", "Look up by image.", ENT],
  ["caudioset / caudioget / cvoicestat", "Stored speech clips and voice counts (Voice add-on).", ENT],
];

const otherClasses: [string, string][] = [
  ["AsyncCrowkis (AsyncCrowkisClient)", "The asyncio client: await ask(), await store(), stream(), and _async versions of cget, cset and the memory and session commands."],
  ["CrowkisMemory(agent, user=, tenant=)", "remember, recall, extract, history, as_of, forget, link, graph, close."],
  ["CrowkisAdmin(base_url, token=)", "HTTP management API: health, get_stats, update_threshold, register_webhook, invalidate_source, flush_tenant, cache_entries, and model-migration helpers."],
  ["Agent(agent_id, tenant=)", "remember, recall, history, forget, link, graph, tool, ask, learn, explain, announce, decides, speak, route_stats, tool_stats, audio_stats, close."],
  ["VoiceSession(agent, voice=)", "answer, decide, cancel, set_values, register_filler, register_fillers, record_private_turn, injections, stats, report_stats."],
  ["Chat(agent, understander)", "turn(thread_id, messages, answer) for chat apps, and forget(thread_id)."],
  ["warm_from_calls(agent, calls)", "Fills the cache from past calls. Needs the decision engine."],
  ["CrowkisError", "The error the SDK raises. Has a retryable flag."],
];

export default function PythonSdkPage() {
  return (
    <article>
      <DocTitle
        eyebrow="SDKs"
        title="Python SDK"
        lead="Keep the answers your model already gave and reuse them when a new question means the same thing. You wrap the model call you already make; Crowkis returns a stored answer when it has one, so you do not pay for the same answer twice."
      />

      <DocH2 id="install">Install</DocH2>
      <DocP>
        The package is called <code className="inline">crowkis</code>. It needs Python 3.9 or newer and
        has no required dependencies.
      </DocP>
      <DocCode title="shell" code={`pip install crowkis`} />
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
        is the dashboard and the management API.
      </DocP>

      <DocH2 id="connect">Connect</DocH2>
      <DocCode
        title="python"
        code={`from crowkis import CrowkisClient

client = CrowkisClient("127.0.0.1", 6383, tenant="my-app", model="gpt-4o-mini")
print(client.ping())
# True`}
      />
      <DocP>
        <code className="inline">Crowkis</code> is a short name for the same class, so{" "}
        <code className="inline">Crowkis(tenant=&quot;my-app&quot;)</code> works too. Host and port
        default to <code className="inline">127.0.0.1</code> and <code className="inline">6383</code>. If
        your server sets <code className="inline">CROWKIS_AUTH_TOKEN</code>, pass the same value as{" "}
        <code className="inline">auth_token=</code> (see{" "}
        <a href="#auth" className="font-semibold text-crow underline underline-offset-2">
          Authentication
        </a>
        ).
      </DocP>

      <DocH2 id="cached">Cache a model call with the decorator</DocH2>
      <DocP>
        This is the easiest way in. Put <code className="inline">@cache.cached</code> on any function
        whose first argument is the question. The first time, your function runs and Crowkis stores the
        answer. When a later question means the same thing, even in other words, Crowkis returns the
        stored answer and your function does not run.
      </DocP>
      <DocCode
        title="python"
        code={`from crowkis import Crowkis

cache = Crowkis(tenant="my-app")

def my_model(prompt: str) -> str:
    # Your real model call goes here: OpenAI, Anthropic, a local model.
    print("  (model called)")
    return "Refunds take 5 to 7 business days after we receive the item."

@cache.cached(ttl=3600)
def answer(prompt: str) -> str:
    return my_model(prompt)

print(answer("How long do refunds take?"))
#   (model called)
# Refunds take 5 to 7 business days after we receive the item.

print(answer("What's the refund timeline?"))
# Refunds take 5 to 7 business days after we receive the item.
# No "(model called)": Crowkis served the stored answer.`}
      />
      <DocP>
        Prefer a plain function call? <code className="inline">ask</code> does the same thing:
      </DocP>
      <DocCode
        title="python"
        code={`from crowkis import Crowkis

cache = Crowkis(tenant="my-app")

text = cache.ask(
    "Do you ship to Canada?",
    compute=lambda prompt: "Yes, we ship to Canada. Delivery takes 4 to 8 business days.",
    ttl=3600,
)
print(text)
# Yes, we ship to Canada. Delivery takes 4 to 8 business days.`}
      />

      <DocH2 id="cset-cget">Store and read answers yourself: cset and cget</DocH2>
      <DocP>
        <code className="inline">cset</code> stores an answer for a question.{" "}
        <code className="inline">cget</code> looks a question up by meaning and returns the stored
        answer as bytes, or <code className="inline">None</code> on a miss.
      </DocP>
      <DocCode
        title="python"
        code={`from crowkis import CrowkisClient

client = CrowkisClient(tenant="my-app")

reason = client.cset(
    "How do I reset my password?",
    "Open Settings, choose Security, then click Reset password.",
    ttl=3600,
)
print(reason)
# None  (None means Crowkis stored the answer)

print(client.cget("I forgot my password, how can I reset it?"))
# b'Open Settings, choose Security, then click Reset password.'

print(client.cget("What is the weather in Paris?"))
# None  (nothing close enough in meaning, so this is a miss)`}
      />
      <DocP>
        Sometimes the server accepts the call but chooses not to keep the answer. Then{" "}
        <code className="inline">cset</code> returns the server&apos;s reason as a string, and the{" "}
        <code className="inline">crowkis</code> logger warns once per reason. The most common one: the
        answer holds personal details that the question does not name, so it could reach the wrong
        person.
      </DocP>
      <DocCode
        title="python"
        code={`from crowkis import CrowkisClient

client = CrowkisClient(tenant="my-app")

reason = client.cset(
    "Who should I contact about a refund?",
    "Email Priya Sharma at priya.sharma@example.com and she will help.",
)
print(reason)
# the answer holds personal details the question does not name, so it would
# never be served; send it with TEMPLATE and {slot} placeholders for those
# details to cache its shape`}
      />
      <DocNote>
        Some writes are refused outright and raise <code className="inline">CrowkisError</code>{" "}
        instead: an answer that does not fit its question, or a question about the asker&apos;s own
        records (&quot;what is my order status?&quot;). The error text says what to do, for example to
        send the answer with <code className="inline">template=True</code> and{" "}
        <code className="inline">{"{slot}"}</code> placeholders.
      </DocNote>
      <DocP>
        Want to know how close the match was? <code className="inline">lookup</code> returns a{" "}
        <code className="inline">CacheHit</code> with the details:
      </DocP>
      <DocCode
        title="python"
        code={`from crowkis import Crowkis

cache = Crowkis(tenant="my-app")

hit = cache.lookup("how can I reset my password")
if hit:
    print(hit.text)
    print(round(hit.similarity, 2), round(hit.confidence, 2), hit.hit_type, hit.ttl_remaining)
else:
    print("miss")
# Open Settings, choose Security, then click Reset password.
# 0.98 0.98 vector 3600`}
      />

      <DocH2 id="tenants-models">Tenants and models keep answers apart</DocH2>
      <DocP>
        A tenant is one customer or app whose cached answers are kept apart from everyone
        else&apos;s. Crowkis never serves one tenant&apos;s answer to another tenant, however close the
        question is.
      </DocP>
      <DocCode
        title="python"
        code={`from crowkis import CrowkisClient

shop_a = CrowkisClient(tenant="my-app")
shop_b = CrowkisClient(tenant="other-app")

shop_a.cset("What are your opening hours?", "We are open 9am to 6pm, Monday to Saturday.")

print(shop_a.cget("When are you open?"))
# b'We are open 9am to 6pm, Monday to Saturday.'
print(shop_b.cget("When are you open?"))
# None  (other-app never sees my-app's answers)`}
      />
      <DocP>
        The model works the same way. An answer stored for a small, cheap model is not served when you
        ask for a larger one, because the larger model might answer better. This works when both the
        write and the read name a model. An answer stored with no model can be served to any model, so
        if you use more than one model, set <code className="inline">model=</code> on every call or
        once on the client.
      </DocP>
      <DocCode
        title="python"
        code={`from crowkis import CrowkisClient

client = CrowkisClient(tenant="my-app")

client.cset(
    "Which payment methods do you accept?",
    "We accept credit cards, debit cards and bank transfer.",
    model="gpt-4o-mini",
)

print(client.cget("Which payment methods do you accept?", model="gpt-4o-mini"))
# b'We accept credit cards, debit cards and bank transfer.'
print(client.cget("Which payment methods do you accept?", model="gpt-4o"))
# None  (an answer from one model is never served for another)`}
      />
      <DocNote>
        The Free edition holds up to 3 tenants and 50,000 cached answers. At the limit, Crowkis refuses
        new writes with a message and deletes nothing.
      </DocNote>

      <DocH2 id="ttl">How long an answer lives (TTL)</DocH2>
      <DocP>
        <code className="inline">ttl</code> is the number of seconds Crowkis keeps serving an answer.
        Leave it out (or pass <code className="inline">None</code> or <code className="inline">0</code>)
        and the server picks a lifetime that suits that kind of question.
      </DocP>
      <DocCode
        title="python"
        code={`from crowkis import Crowkis

cache = Crowkis(tenant="my-app")

cache.store("Is the summer sale still on?", "Yes, the summer sale runs until the end of August.", ttl=60)
print(cache.lookup("Is the summer sale still on?").ttl_remaining)
# 60  (seconds left; after that Crowkis stops serving it)`}
      />

      <DocH2 id="memory">Agent memory</DocH2>
      <DocP>
        Memory lets an agent remember facts about a user between conversations, and find them again by
        meaning. Facts are kept per agent and per user, and they survive a server restart.
      </DocP>
      <DocCode
        title="python"
        code={`from crowkis import CrowkisMemory

mem = CrowkisMemory(agent="support-bot", user="alice", tenant="my-app")
mem.remember("Alice prefers email over phone")
mem.remember("Alice's plan renews in March")

print(mem.recall("how should I contact Alice?", k=1))
# [[b'Alice prefers email over phone', b'0.9030']]  (the fact and how close it is)

bob = CrowkisMemory(agent="support-bot", user="bob", tenant="my-app")
print(bob.recall("how should I contact Alice?"))
# []  (Bob's memory is separate from Alice's)`}
      />
      <DocP>
        <code className="inline">mem.extract(transcript)</code> pulls facts out of a conversation of any
        length. Memory also keeps old versions (<code className="inline">history</code>), answers
        &quot;what did we know at this time&quot; (<code className="inline">as_of</code>), and stores
        links between things (<code className="inline">link</code>, <code className="inline">graph</code>).
      </DocP>

      <DocH2 id="langchain">LangChain and LangGraph</DocH2>
      <DocP>
        One line makes every LangChain model call check Crowkis first. LangGraph runs on LangChain
        models, so the same line covers your graphs. You need{" "}
        <code className="inline">langchain-core</code> installed.
      </DocP>
      <DocCode
        title="python"
        code={`from langchain_core.globals import set_llm_cache
from crowkis.integrations.langchain import CrowkisCache

set_llm_cache(CrowkisCache(tenant="my-app", ttl=3600))`}
      />
      <DocP>
        A full, tested example for LangChain, LangGraph and the OpenAI wrapper, with its limits, is on the{" "}
        <a href="/docs/frameworks" className="font-semibold text-crow underline underline-offset-2">
          frameworks page
        </a>
        .
      </DocP>

      <DocH2 id="async">Async apps</DocH2>
      <DocP>
        For asyncio code, use <code className="inline">AsyncCrowkis</code>. It takes the same options as
        the normal client. <code className="inline">ask</code> and <code className="inline">store</code>{" "}
        are awaited, and the lower-level commands have an <code className="inline">_async</code> version
        (<code className="inline">cget_async</code>, <code className="inline">cset_async</code>,{" "}
        <code className="inline">cmemget_async</code> and so on).
      </DocP>
      <DocCode
        title="python"
        code={`import asyncio
from crowkis import AsyncCrowkis

async def my_model(prompt: str) -> str:
    return "You can change your delivery address in Orders, under Edit delivery."

async def main():
    async with AsyncCrowkis(tenant="my-app") as cache:
        text = await cache.ask("How do I change my delivery address?", my_model, ttl=3600)
        print(text)
        # You can change your delivery address in Orders, under Edit delivery.

        again = await cache.cget_async("How can I update the delivery address?")
        print(again)
        # b'You can change your delivery address in Orders, under Edit delivery.'

asyncio.run(main())`}
      />

      <DocH2 id="errors">Errors</DocH2>
      <DocP>
        The SDK raises one error type, <code className="inline">CrowkisError</code>. Its message is the
        server&apos;s own text, or says which connection failed. Commands that need the Enterprise
        edition answer <code className="inline">ERR ENTERPRISE</code> on the Free edition.
      </DocP>
      <DocCode
        title="python"
        code={`from crowkis import CrowkisClient, CrowkisError

client = CrowkisClient(tenant="my-app")

try:
    client.cpin("What are your opening hours?", "We are open 9am to 6pm.")
except CrowkisError as error:
    print(error)
# ERR ENTERPRISE Pinned answers is an Enterprise feature. ...

down = CrowkisClient(port=6999, max_retries=1)
try:
    down.cget("anything")
except CrowkisError as error:
    print(error)
# connection to 127.0.0.1:6999 failed after 2 attempt(s): [Errno 61] Connection refused`}
      />

      <DocH2 id="timeouts">Timeouts, retries and fail_soft</DocH2>
      <DocP>
        A cache should never take your app down. These options control what happens when the server is
        slow or cannot be reached:
      </DocP>
      <DocCode
        title="python"
        code={`from crowkis import Crowkis

def report(error: Exception) -> None:
    print("cache unavailable:", error)

cache = Crowkis(
    port=6999,             # nothing listens here, to show what happens
    tenant="my-app",
    timeout=2.0,           # seconds to wait for a connection or a reply
    max_retries=2,         # tries again on a network failure, with a growing pause
    backoff_base=0.1,      # first pause, in seconds
    fail_soft=True,        # a failure becomes a cache miss instead of an error
    on_error=report,
)

@cache.cached(ttl=3600)
def answer(prompt: str) -> str:
    return "Our support team answers within one business day."

print(answer("How fast does support reply?"))
# cache unavailable: connection to 127.0.0.1:6999 failed after 3 attempt(s): ...
# cache unavailable: connection to 127.0.0.1:6999 failed after 3 attempt(s): ...
# Our support team answers within one business day.`}
      />
      <DocP>
        Defaults: <code className="inline">timeout=5.0</code>, <code className="inline">max_retries=2</code>,{" "}
        <code className="inline">backoff_base=0.1</code>, <code className="inline">pool_size=8</code>{" "}
        connections, <code className="inline">fail_soft=False</code>. You can also set{" "}
        <code className="inline">connect_timeout</code> and <code className="inline">read_timeout</code>{" "}
        on their own. A command that timed out after it was sent is not sent again, so a write is never
        applied twice. When the server answers <code className="inline">BUSY</code>, the client waits as
        long as the server asks and tries again.
      </DocP>

      <DocH2 id="voice">Voice agents</DocH2>
      <DocP>
        <code className="inline">VoiceSession</code> decides, turn by turn, whether a caller can be
        answered from the cache or needs the model. The privacy rule: an answer about one caller&apos;s
        own records is never stored for, or spoken to, another caller.
      </DocP>
      <DocCode
        title="python"
        code={`from crowkis import Agent, VoiceSession

agent = Agent("support-line", tenant="my-app")
session = VoiceSession(agent, voice="my-voice")

def my_model(messages):
    # Called only when the cache cannot answer, with the messages Crowkis chose.
    return "We are open from 8am to 8pm every day."

first = session.answer("What time do you open on Sundays?", my_model)
print(first.action, first.stored, first.text)
# infer True We are open from 8am to 8pm every day.

second = session.answer("What time do you open on Sundays?", my_model)
print(second.action, second.text)
# serve We are open from 8am to 8pm every day.   (spoken from the cache, no model call)

private = session.answer("What is the balance on my account?", my_model)
print(private.stored, private.not_stored)
# False about this caller, with no declared value to make a shared answer shape from`}
      />
      <DocP>
        <code className="inline">action</code> is <code className="inline">&quot;serve&quot;</code> when
        the answer came from the cache and <code className="inline">&quot;infer&quot;</code> when the
        model answered. When an answer was not stored, <code className="inline">not_stored</code> says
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
        title="python"
        code={`import os
from crowkis import Crowkis, CrowkisAdmin

token = os.environ["CROWKIS_AUTH_TOKEN"]

cache = Crowkis(host="127.0.0.1", port=6383, tenant="my-app", auth_token=token)
admin = CrowkisAdmin("http://127.0.0.1:6384", token=token)

print(cache.ping())
# True`}
      />
      <DocNote>
        A wrong token raises <code className="inline">CrowkisError</code> straight away and is not
        retried. If the client sends a token but the server has none set, the error says so.
      </DocNote>

      <DocH2 id="admin">Management API: CrowkisAdmin</DocH2>
      <DocP>
        <code className="inline">CrowkisAdmin</code> talks to the HTTP management API on port{" "}
        <code className="inline">6384</code>. Health and statistics need no token.
      </DocP>
      <DocCode
        title="python"
        code={`from crowkis import CrowkisAdmin

admin = CrowkisAdmin("http://127.0.0.1:6384")

print(admin.health()["status"])
# ok
stats = admin.get_stats()
print(sorted(stats)[:5])
# ['budgets', 'evals', 'global', 'license', 'models']`}
      />
      <DocP>
        Writes such as <code className="inline">flush_tenant</code>,{" "}
        <code className="inline">register_webhook</code> and{" "}
        <code className="inline">invalidate_source</code> need <code className="inline">token=</code>.
        On a server with no <code className="inline">CROWKIS_AUTH_TOKEN</code>,{" "}
        <code className="inline">cache_entries</code> is refused too, because it shows stored answers.
      </DocP>

      <DocH2 id="reference">Method reference</DocH2>
      <DocP>
        Every public method of <code className="inline">CrowkisClient</code> (also called{" "}
        <code className="inline">Crowkis</code>). Methods marked Enterprise answer{" "}
        <code className="inline">ERR ENTERPRISE</code> on the Free edition. For a short list inside
        Python, run <code className="inline">crowkis.help()</code> or{" "}
        <code className="inline">crowkis.help(&quot;memory&quot;)</code>.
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
      <DocP>The other classes the package exports:</DocP>
      <DocTable
        head={["Class", "Main methods"]}
        rows={otherClasses.map(([c, d]) => [
          <code key="c" className="inline">
            {c}
          </code>,
          d,
        ])}
      />

      <DocPager prev={["Security", "/docs/security"]} next={["Node.js SDK", "/docs/sdk-node"]} />
    </article>
  );
}
