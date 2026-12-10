import { Metadata } from "next";
import { DocTitle, DocH2, DocP, DocCode, DocNote, DocPager } from "@/components/layout/docs-shell";

export const metadata: Metadata = {
  title: "LangChain, LangGraph and OpenAI caching with Crowkis",
  description:
    "Add Crowkis to LangChain, LangGraph, LangChain.js or the OpenAI Python client: cache model answers by meaning and give agents memory. Tested on Crowkis 0.5.2.",
  alternates: { canonical: "/docs/frameworks" },
  openGraph: {
    title: "LangChain, LangGraph and OpenAI caching with Crowkis | Crowkis docs",
    description:
      "Add Crowkis to LangChain, LangGraph, LangChain.js or the OpenAI Python client: cache model answers by meaning and give agents memory. Tested on Crowkis 0.5.2.",
    url: "/docs/frameworks",
    type: "article",
  },
  keywords: [
    "LangChain semantic cache",
    "LangGraph agent memory",
    "LangChain.js cache",
    "set_llm_cache semantic",
    "cache OpenAI API responses",
    "LLM cache for agents",
  ],
};

export default function FrameworksPage() {
  return (
    <article>
      <DocTitle
        eyebrow="SDKs and integrations"
        title="LangChain, LangGraph and OpenAI"
        lead="If your app already uses LangChain, LangGraph or the OpenAI client, you can add Crowkis without rewriting it. Model calls check Crowkis first, so a question Crowkis has already answered does not reach the model again."
      />

      <DocP>
        The SDKs ship three ready-made integrations: a cache for LangChain (Python and JavaScript), a
        drop-in wrapper for the OpenAI Python client, and agent memory you can call from any LangGraph
        node. Everything else works through the plain SDK, because Crowkis caches by wrapping a function
        you already have. Start a Crowkis server first, as shown in the{" "}
        <a href="/docs/sdk-python#install" className="font-semibold text-crow underline underline-offset-2">
          Python SDK guide
        </a>
        .
      </DocP>

      <DocH2 id="langchain">LangChain (Python)</DocH2>
      <DocP>
        Set <code className="inline">CrowkisCache</code> once with LangChain&apos;s{" "}
        <code className="inline">set_llm_cache</code> and every model call in your app checks Crowkis
        first. When the same question comes again, Crowkis returns the stored answer and the model does
        not run. You need <code className="inline">langchain-core</code>; the{" "}
        <code className="inline">crowkis[langchain]</code> extra installs it.
      </DocP>
      <DocCode title="shell" code={`pip install "crowkis[langchain]"`} />
      <DocCode
        title="python"
        code={`from langchain_core.globals import set_llm_cache
from langchain_core.language_models.fake import FakeListLLM
from crowkis.integrations.langchain import CrowkisCache

set_llm_cache(CrowkisCache(tenant="my-app", ttl=3600))

# A stand-in model so this runs anywhere. Use your own, e.g. ChatOpenAI(model="gpt-4o-mini").
llm = FakeListLLM(responses=["Refunds take 5 to 7 business days after we receive the item.", "second model call"])

print(llm.invoke("How long do refunds take?"))
# Refunds take 5 to 7 business days after we receive the item.   (miss: the model ran, Crowkis stored the answer)
print(llm.invoke("How long do refunds take?"))
# Refunds take 5 to 7 business days after we receive the item.   (hit: the model did not run)`}
      />
      <DocP>
        The stand-in model would have said &quot;second model call&quot; if it had run again. Crowkis
        keeps answers apart per model setup, so a cached answer from one model is not served to
        another. Chat models work too; Crowkis gives back the whole message as it was stored.
      </DocP>
      <DocNote>
        In 0.5.2, reworded questions match less often through this cache than through the plain SDK.
        LangChain hands the cache its own serialized form of the prompt (for chat models, the whole
        message list) and of the answer, and Crowkis compares those. If matching by meaning matters
        most, wrap your chain call with <code className="inline">cache.ask()</code> or the{" "}
        <a href="/docs/sdk-python#cached" className="font-semibold text-crow underline underline-offset-2">
          decorator
        </a>{" "}
        instead. Also, when Crowkis refuses to store an answer (for example one that does not fit its
        question), the <code className="inline">CrowkisError</code> reaches your{" "}
        <code className="inline">invoke()</code> call.
      </DocNote>
      <DocNote>
        <code className="inline">CrowkisCache</code> also takes <code className="inline">host</code>,{" "}
        <code className="inline">port</code>, <code className="inline">auth_token</code> and{" "}
        <code className="inline">threshold</code>, or an existing client as{" "}
        <code className="inline">CrowkisCache(client)</code>. LangChain may print a warning that its{" "}
        <code className="inline">loads</code> function is in beta when a cached answer is read back.
      </DocNote>

      <DocH2 id="langgraph">LangGraph</DocH2>
      <DocP>
        LangGraph runs on LangChain models, so the <code className="inline">set_llm_cache</code> line
        above already caches every model call inside your graph. For memory, call{" "}
        <code className="inline">CrowkisMemory</code> from a node: recall what you know about the user
        before the model call, and remember new facts after it. Memory is kept per agent and per user and
        survives restarts.
      </DocP>
      <DocCode
        title="python"
        code={`from typing import TypedDict

from langgraph.graph import StateGraph, START, END
from crowkis import CrowkisMemory


class State(TypedDict):
    user_id: str
    question: str
    known: list
    answer: str


def recall(state: State):
    mem = CrowkisMemory(agent="support", user=state["user_id"], tenant="my-app")
    facts = mem.recall(state["question"], k=3)
    return {"known": [fact.decode() for fact, _score in facts]}


def respond(state: State):
    # Your model call goes here, with state["known"] in the prompt.
    answer = f"Known about you: {state['known']}"
    CrowkisMemory(agent="support", user=state["user_id"], tenant="my-app").remember(
        f"Asked: {state['question']}"
    )
    return {"answer": answer}


graph = StateGraph(State)
graph.add_node("recall", recall)
graph.add_node("respond", respond)
graph.add_edge(START, "recall")
graph.add_edge("recall", "respond")
graph.add_edge("respond", END)
app = graph.compile()

CrowkisMemory(agent="support", user="u_42", tenant="my-app").remember("The user lives in Lisbon")
print(app.invoke({"user_id": "u_42", "question": "Where do I live?"})["answer"])
# Known about you: ['The user lives in Lisbon']`}
      />

      <DocH2 id="langchain-js">LangChain.js</DocH2>
      <DocP>
        In Node, pass a <code className="inline">CrowkisCache</code> from{" "}
        <code className="inline">@crowkis/client/langchain</code> as the{" "}
        <code className="inline">cache</code> option of a LangChain.js model. It needs no extra package
        from Crowkis; you bring <code className="inline">@langchain/core</code> and your model.
      </DocP>
      <DocCode
        title="javascript"
        code={`import { CrowkisCache } from "@crowkis/client/langchain";
import { FakeLLM } from "@langchain/core/utils/testing";

// A stand-in text model so this runs anywhere. In your app: new OpenAI({ cache }).
class MyModel extends FakeLLM {
  async _call(prompt) {
    console.log("  (model called)");
    return "You can cancel any time from Settings, under Billing.";
  }
}

const cache = new CrowkisCache({ tenant: "my-app", ttl: 3600 });
const llm = new MyModel({ cache });

console.log(await llm.invoke("How do I cancel my subscription?"));
//   (model called)
// You can cancel any time from Settings, under Billing.
console.log(await llm.invoke("How can I cancel my plan?"));
// You can cancel any time from Settings, under Billing.   (from Crowkis, no model call)
cache.client.close();`}
      />
      <DocNote>
        Use it with text models (such as <code className="inline">OpenAI</code> from{" "}
        <code className="inline">@langchain/openai</code>). In 0.5.2 the JavaScript cache stores only the
        text of an answer, so on a cache hit a chat model (such as{" "}
        <code className="inline">ChatOpenAI</code>) returns <code className="inline">undefined</code>{" "}
        instead of a message. For chat models in Node, call{" "}
        <code className="inline">cache.ask()</code> from the{" "}
        <a href="/docs/sdk-node#cached" className="font-semibold text-crow underline underline-offset-2">
          Node SDK
        </a>{" "}
        around your model call instead.
      </DocNote>

      <DocH2 id="openai">OpenAI Python client</DocH2>
      <DocP>
        <code className="inline">CachedOpenAI</code> stands in for <code className="inline">OpenAI()</code>.
        Each <code className="inline">client.chat.completions.create(...)</code> asks Crowkis first. On a
        hit the answer comes back without calling OpenAI. On a miss it calls OpenAI and stores the
        answer. You need the <code className="inline">openai</code> package and your usual{" "}
        <code className="inline">OPENAI_API_KEY</code>.
      </DocP>
      <DocCode
        title="python"
        code={`from crowkis.openai_wrapper import CachedOpenAI

client = CachedOpenAI(tenant="my-app", ttl=3600)   # instead of OpenAI()

messages = [{"role": "user", "content": "What is a semantic cache?"}]
first = client.chat.completions.create(model="gpt-4o-mini", messages=messages)
again = client.chat.completions.create(model="gpt-4o-mini", messages=messages)

print(again.choices[0].message.content == first.choices[0].message.content)
# True
print(getattr(again, "crowkis_cache_hit", False))
# True  (the second call never reached OpenAI)`}
      />
      <DocP>Good to know before you use it:</DocP>
      <ul className="mt-3 list-disc space-y-1.5 pl-6 text-ink-soft">
        <li>
          A cache hit returns a small object with <code className="inline">choices[0].message.content</code>,
          not the full OpenAI response.
        </li>
        <li>
          Requests with <code className="inline">stream=True</code> go straight to OpenAI and are not
          cached.
        </li>
        <li>
          The lookup uses the whole message list and the model name, so a change to any message is a
          different question.
        </li>
        <li>
          It connects with <code className="inline">crowkis_host</code> and{" "}
          <code className="inline">crowkis_port</code> and takes no token, so in 0.5.2 it works only with
          a server that does not set <code className="inline">CROWKIS_AUTH_TOKEN</code>.
        </li>
      </ul>

      <DocH2 id="any">Any other framework</DocH2>
      <DocP>
        LlamaIndex, CrewAI, AutoGen, a provider SDK or your own loop: if the model call is a function
        that takes the question first, the decorator caches it. Memory works the same way, through{" "}
        <code className="inline">CrowkisMemory</code> in any agent step.
      </DocP>
      <DocCode
        title="python"
        code={`from crowkis import Crowkis

cache = Crowkis(tenant="my-app")

@cache.cached(ttl=3600)
def answer(prompt: str) -> str:
    return "Our support team answers within one business day."   # your model or tool call

print(answer("How fast does support reply?"))
# Our support team answers within one business day.`}
      />
      <DocP>
        Building a voice agent with Pipecat? The Python SDK also ships{" "}
        <code className="inline">crowkis.integrations.pipecat</code>, which puts a{" "}
        <code className="inline">VoiceSession</code> in front of the model and the speech step of a
        Pipecat pipeline. It needs <code className="inline">pipecat-ai</code> (the{" "}
        <code className="inline">crowkis[pipecat]</code> extra).
      </DocP>

      <DocPager prev={["Node.js SDK", "/docs/sdk-node"]} />
    </article>
  );
}
