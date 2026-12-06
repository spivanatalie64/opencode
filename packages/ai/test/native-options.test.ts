import { expect, test } from "bun:test"
import { ai, Media, type LanguageModel } from "../src/index.js"
import { AmazonBedrock } from "../src/providers/amazon-bedrock.js"
import { Anthropic } from "../src/providers/anthropic.js"
import { Cohere } from "../src/providers/cohere.js"
import { Google } from "../src/providers/google.js"
import { Mistral } from "../src/providers/mistral.js"
import { OpenAI } from "../src/providers/openai.js"
import { OpenAICompatibleResponses } from "../src/providers/openai-compatible-responses.js"
import { XAI } from "../src/providers/xai.js"

// An unknown `native` key is sent as written; a mapped key wins over a raw key it collides with.
const native = { temperature_k: 1 }
const openai = OpenAI.openai({ apiKey: "k" })
const google = Google.google({ apiKey: "k" })
type Send = (http: { fetch: typeof globalThis.fetch }) => Promise<unknown>
const text =
  (model: LanguageModel, input: Record<string, unknown> = native): Send =>
  (http) =>
    ai.text({ model, prompt: "Hi", native: input, http })

const cases: ReadonlyArray<readonly [string, Send, Record<string, unknown>?]> = [
  ["responses", text(openai.model("gpt-5"))],
  [
    "open responses",
    text(OpenAICompatibleResponses.openaiCompatibleResponses({ apiKey: "k", baseURL: "https://x.test" }).model("m")),
  ],
  [
    "chat completions",
    text(openai.model("gpt-4o", { api: "chat-completions" }), {
      ...native,
      reasoningEffort: "high",
      reasoning_effort: "low",
    }),
    { ...native, reasoning_effort: "high" },
  ],
  ["anthropic messages", text(Anthropic.anthropic({ apiKey: "k" }).model("claude-sonnet-4-5"))],
  ["gemini generate-content", text(google.model("gemini-2.5-flash"))],
  ["gemini interactions", text(google.model("gemini-2.5-flash", { api: "interactions" }))],
  [
    "bedrock converse",
    text(AmazonBedrock.amazonBedrock({ apiKey: "k", region: "us-east-1" }).model("amazon.nova-pro-v1:0")),
    { additionalModelRequestFields: native },
  ],
  ["cohere chat", text(Cohere.cohere({ apiKey: "k" }).model("command-a-03-2025"))],
  ["mistral chat", text(Mistral.mistral({ apiKey: "k" }).model("mistral-large-latest"))],
  ["image", (http) => ai.image.generate({ model: openai.image("gpt-image-2"), prompt: "Hi", native, http })],
  ["speech", (http) => ai.speech.generate({ model: openai.speech("gpt-4o-mini-tts"), text: "Hi", native, http })],
  [
    "transcription",
    (http) =>
      ai.transcription.generate({
        model: openai.transcription("gpt-4o-transcribe"),
        audio: Media.bytes(Uint8Array.from([0x49, 0x44, 0x33]), "audio/mpeg"),
        native,
        http,
      }),
    { temperature_k: "1" },
  ],
  [
    "video",
    (http) =>
      ai.video.generate({
        model: XAI.xai({ apiKey: "k" }).video("grok-imagine-video-1.5"),
        prompt: "Hi",
        native,
        http,
      }),
  ],
  [
    "embedding",
    (http) =>
      ai.embedding.generate({ model: openai.embedding("text-embedding-3-small"), values: ["Hi"], native, http }),
  ],
  [
    "decision",
    (http) =>
      ai.decision.generate({
        model: openai.decision("gpt-6-luna"),
        input: "Hi",
        questions: [{ name: "q", type: "choice", instructions: "?", choices: [{ value: true }] }],
        native,
        http,
      }),
  ],
]

test.each(cases)("%s sends unknown native options as written", async (_, send, sent = native) => {
  const bodies: Array<unknown> = []
  const fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(input, init)
    const multipart = request.headers.get("content-type")?.startsWith("multipart/")
    bodies.push(multipart ? Object.fromEntries(await request.formData()) : await request.json())
    return new Response("{}", { status: 400 })
  }
  await send({ fetch: Object.assign(fetch, { preconnect: globalThis.fetch.preconnect }) }).catch(() => undefined)
  expect(bodies[0]).toMatchObject(sent)
})
