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
import { WhatIsFlow } from "@/components/docs/what-is-flow";

const TITLE = "What is Crowkis? A cache for LLM answers, explained";
const DESCRIPTION =
  "What Crowkis is, the problem it solves, and how it matches questions by meaning so your app stops paying the model twice for the same answer.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/docs/what-is-crowkis" },
  openGraph: {
    title: `${TITLE} | Crowkis docs`,
    description: DESCRIPTION,
    url: "/docs/what-is-crowkis",
    type: "article",
  },
  keywords: [
    "what is a semantic cache",
    "semantic cache for LLM",
    "LLM response caching",
    "cache LLM answers by meaning",
    "reduce LLM API cost",
    "Redis compatible LLM cache",
    "self-hosted LLM cache",
  ],
};

const link = "font-semibold text-crow underline underline-offset-2";

export default function WhatIsCrowkisPage() {
  return (
    <article>
      <DocTitle
        eyebrow="Getting started"
        title="What is Crowkis?"
        lead="Crowkis keeps the answers your app already paid a model for, and hands one back when a new question means the same thing. The model is not called again, so you do not pay twice."
      />

      <DocH2 id="problem">The problem</DocH2>
      <DocP>
        An app built on a large language model (LLM), such as a support bot or an AI agent, sends
        every question to a model provider and pays for every answer. People ask the same things
        over and over, and they rarely use the same words. One person writes &quot;What is the
        capital of France?&quot;, the next writes &quot;Which city is the capital of France?&quot;.
        The app pays the model for both, and gets the same answer both times.
      </DocP>

      <DocH2 id="cache">What a cache is</DocH2>
      <DocP>
        A cache keeps the answer to a question you were already asked, so you do not have to work
        it out again. The first time, you do the work and write the answer down. The next time
        someone asks, you read it back. That is much faster than asking the model, and it costs
        nothing.
      </DocP>
      <DocP>
        An ordinary cache only finds an answer when the question is exactly the same, letter for
        letter. Change one word and it finds nothing. With LLM apps the wording almost always
        changes, so an ordinary cache misses most of the time.
      </DocP>

      <DocH2 id="meaning">Matched by meaning</DocH2>
      <DocP>
        Crowkis compares what a question means, not how it is spelled. It turns each question into
        a list of numbers that captures its meaning (called an embedding), using a model that ships
        inside Crowkis. Two questions that mean the same thing get numbers that sit close
        together, so Crowkis can tell they ask for the same answer.
      </DocP>
      <DocP>
        Here is the whole idea in three commands. Crowkis speaks the same wire protocol as Redis,
        so any Redis client works; this uses <code className="inline">redis-cli</code> against a
        Crowkis server started from the{" "}
        <Link href="/docs/quickstart" className={link}>
          quickstart
        </Link>
        :
      </DocP>
      <DocCode
        title="shell"
        code={`redis-cli -p 6383 CSET "What is the capital of France?" "The capital of France is Paris."
# OK

redis-cli -p 6383 CGET "Which city is the capital of France?"
# The capital of France is Paris.      <- different words, same meaning: a hit

redis-cli -p 6383 CGET "What is the capital of Germany?"
# (nil)                                 <- a different question: a miss`}
      />
      <DocP>
        <code className="inline">CSET</code> stores an answer with its question.{" "}
        <code className="inline">CGET</code> looks for a stored answer whose question means the
        same thing. The second question used different words and still found the answer. The
        third asked about another country, so Crowkis returned nothing and your app would ask the
        model.
      </DocP>

      <DocH2 id="why">Why Crowkis was built</DocH2>
      <DocP>
        LLM apps waste money working out answers they already have. There were two common fixes,
        and both fall short:
      </DocP>
      <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-ink-soft">
        <li>
          A plain key-value cache misses too often, because the prompt changes a little every time.
        </li>
        <li>
          A raw vector search cache is risky, because &quot;similar&quot; does not always mean
          &quot;safe to reuse&quot;. A question with a different number can look almost the same
          and need a different answer.
        </li>
      </ul>
      <DocP>
        Crowkis sits between those two. It works with any Redis client and keeps simple cache
        commands, and it adds checks on meaning, structure, confidence, freshness and
        safety before it reuses an answer. It also records what it served, refused, saved and
        blocked, so you can see the evidence on the dashboard.
      </DocP>

      <DocH2 id="flow">How a request flows</DocH2>
      <WhatIsFlow />
      <ol className="mt-5 list-decimal space-y-2 pl-6 leading-relaxed text-ink-soft">
        <li>Your app asks Crowkis first, before it calls the model.</li>
        <li>
          On a hit, Crowkis returns the stored answer. The model is not called, and the reply comes
          back straight from your own server.
        </li>
        <li>
          On a miss, Crowkis returns nothing. Your app calls its model exactly as it did before,
          then stores the answer in Crowkis. The next question with the same meaning is a hit.
        </li>
      </ol>
      <DocP>The same flow with the Python SDK:</DocP>
      <DocCode
        title="python"
        code={`from crowkis import CrowkisClient

cache = CrowkisClient("localhost", 6383, tenant="acme", model="gpt-4o-mini")

def call_your_model(question):
    return "The capital of France is Paris."   # your real model call goes here

def ask(question):
    answer = cache.cget(question)
    if answer is not None:
        return "hit: " + answer.decode()
    answer = call_your_model(question)
    cache.cset(question, answer)
    return "miss: " + answer

print(ask("What is the capital of France?"))
# miss: The capital of France is Paris.
print(ask("Which city is the capital of France?"))
# hit: The capital of France is Paris.`}
      />
      <DocP>
        Crowkis works with any model provider, because your app still makes the model call. The
        SDKs can also wrap the whole pattern in one call; see the{" "}
        <Link href="/docs/sdk-python" className={link}>
          Python SDK
        </Link>{" "}
        and{" "}
        <Link href="/docs/sdk-node" className={link}>
          Node SDK
        </Link>{" "}
        pages.
      </DocP>

      <DocH2 id="inside">Inside Crowkis</DocH2>
      <figure className="card-quiet mt-6 p-4 sm:p-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/docs/crowkis-inside.svg"
          alt="Exploded drawing of the layers inside Crowkis, top to bottom: your app; the connection gate on cache port 6383 with one token and protected mode; write checks that make answers fit their question and redact personal details; the meaning match with the embedding model, answer judge and near-miss guard, keeping tenants and models apart; the HNSW vector index beside the answer store; the storage engine with its write-ahead log; and the /data volume."
          className="h-auto w-full"
          loading="lazy"
        />
        <figcaption className="mt-3 text-sm text-ink-soft">
          The parts of one Crowkis server. Everything runs inside one container on your machine.
        </figcaption>
      </figure>

      <DocH2 id="safety">The safety layers</DocH2>
      <DocP>
        A cache that hands back the wrong answer is worse than no cache. Crowkis checks answers on
        the way in and on the way out:
      </DocP>
      <DocTable
        head={["Layer", "What it does"]}
        rows={[
          [
            "Write checks",
            "Every answer is checked before it is stored. An answer that does not fit its question is refused.",
          ],
          [
            "Tenant separation",
            "A tenant is one customer or app whose answers are kept apart from everyone else's. An answer stored for one tenant is never served to another.",
          ],
          [
            "Model separation",
            "An answer stored for one model is never served to a request for a different model.",
          ],
          [
            "Privacy redaction",
            "Personal details are redacted before an answer is stored. An answer holding personal details its question does not name is not stored at all.",
          ],
          [
            "Near-miss guard",
            "A question with a different number, a question with no real content, or one that is mostly digits (an account number, a PIN) only matches exactly.",
          ],
        ]}
      />
      <DocP>
        The details, and how to turn on a token for remote clients, are on the{" "}
        <Link href="/docs/security" className={link}>
          security and privacy
        </Link>{" "}
        page.
      </DocP>

      <DocH2 id="not">What Crowkis does not do</DocH2>
      <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-ink-soft">
        <li>
          It is not a vector database. It uses a vector index inside to match questions, but it is
          a cache and memory layer for model answers, not a store for your documents.
        </li>
        <li>
          It does not replace your model. Your app still calls the model on every miss.
        </li>
        <li>
          It does not match every rewording. Crowkis would rather miss than serve a wrong answer,
          so some rephrased questions still go to the model.
        </li>
        <li>
          The free Community edition has limits: 3 tenants and 50,000 cached answers. At the limit
          Crowkis refuses new writes with a message that says so, and deletes nothing. Enterprise
          commands answer <code className="inline">ERR ENTERPRISE</code> and change nothing. See{" "}
          <Link href="/docs/editions" className={link}>
            editions and licence
          </Link>
          .
        </li>
      </ul>
      <DocNote>
        Crowkis is self-hosted. It runs as one Docker image on your own machines, the embedding
        model runs inside it, and your data never leaves your machines.
      </DocNote>

      <DocPager prev={["Docs home", "/docs"]} next={["Quickstart", "/docs/quickstart"]} />
    </article>
  );
}
