import { describe, expect, test } from "bun:test"
import { ai, Media, type LanguageModel } from "../src/index.js"
import { AmazonBedrock } from "../src/providers/amazon-bedrock.js"
import { Anthropic } from "../src/providers/anthropic.js"
import { Cohere } from "../src/providers/cohere.js"
import { Google } from "../src/providers/google.js"
import { Mistral } from "../src/providers/mistral.js"
import { OpenAI } from "../src/providers/openai.js"
import { OpenAICompatibleResponses } from "../src/providers/openai-compatible-responses.js"
import { XAI } from "../src/providers/xai.js"

// A `native` key the SDK doesn't know is sent as written, wherever the wire format takes extra parameters.
const native = { temperature_k: 1 }
const prompt = "Hello"
const openai = OpenAI.openai({ apiKey: "test" })
const google = Google.google({ apiKey: "test" })

type Send = (fetch: typeof globalThis.fetch) => Promise<unknown>
const text =
  (model: LanguageModel, options: Record<string, unknown> = native): Send =>
  (fetch) =>
    ai.text({ model, prompt, native: options, http: { fetch } })

const cases: ReadonlyArray<readonly [name: string, send: Send, sent?: Record<string, unknown>]> = [
  ["responses", text(openai.model("gpt-5"))],
  [
    "open responses",
    text(OpenAICompatibleResponses.openaiCompatibleResponses({ apiKey: "test", baseURL: "https://x.test" }).model("m")),
  ],
  ["chat completions", text(openai.model("gpt-4o", { api: "chat-completions" }))],
  [
    "chat completions, where a mapped key wins",
    text(openai.model("gpt-4o", { api: "chat-completions" }), { reasoningEffort: "high", reasoning_effort: "low" }),
    { reasoning_effort: "high" },
  ],
  ["anthropic messages", text(Anthropic.anthropic({ apiKey: "test" }).model("claude-sonnet-4-5"))],
  ["gemini generate-content", text(google.model("gemini-2.5-flash"))],
  ["gemini interactions", text(google.model("gemini-2.5-flash", { api: "interactions" }))],
  [
    "bedrock converse",
    text(AmazonBedrock.amazonBedrock({ apiKey: "test", region: "us-east-1" }).model("amazon.nova-pro-v1:0")),
    { additionalModelRequestFields: native },
  ],
  ["cohere chat", text(Cohere.cohere({ apiKey: "test" }).model("command-a-03-2025"))],
  ["mistral chat", text(Mistral.mistral({ apiKey: "test" }).model("mistral-large-latest"))],
  ["image", (fetch) => ai.image.generate({ model: openai.image("gpt-image-2"), prompt, native, http: { fetch } })],
  [
    "speech",
    (fetch) => ai.speech.generate({ model: openai.speech("gpt-4o-mini-tts"), text: prompt, native, http: { fetch } }),
  ],
  [
    "transcription",
    (fetch) =>
      ai.transcription.generate({
        model: openai.transcription("gpt-4o-transcribe"),
        audio: Media.bytes(Uint8Array.from([0x49, 0x44, 0x33, 1, 2, 3]), "audio/mpeg"),
        native,
        http: { fetch },
      }),
    { temperature_k: "1" },
  ],
  [
    "video",
    (fetch) =>
      ai.video.generate({
        model: XAI.xai({ apiKey: "test" }).video("grok-imagine-video-1.5"),
        prompt,
        native,
        http: { fetch },
      }),
  ],
  [
    "embedding",
    (fetch) =>
      ai.embedding.generate({
        model: openai.embedding("text-embedding-3-small"),
        values: [prompt],
        native,
        http: { fetch },
      }),
  ],
  [
    "decision",
    (fetch) =>
      ai.decision.generate({
        model: openai.decision("gpt-6-luna"),
        input: prompt,
        questions: [{ name: "greeting", type: "choice", instructions: "Greeting?", choices: [{ value: true }] }],
        native,
        http: { fetch },
      }),
  ],
]

describe("unknown native options", () => {
  test.each(cases)("%s sends them as written", async (_, send, sent = native) => {
    const bodies: Array<Record<string, unknown>> = []
    const fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = new Request(input, init)
      bodies.push(
        request.headers.get("content-type")?.startsWith("multipart/")
          ? Object.fromEntries(await request.formData())
          : await request.json(),
      )
      return new Response("{}", { status: 400 })
    }
    await send(Object.assign(fetch, { preconnect: globalThis.fetch.preconnect })).catch(() => undefined)
    expect(bodies[0]).toMatchObject(sent)
  })
})
