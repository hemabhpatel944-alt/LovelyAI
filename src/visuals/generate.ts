import { z } from 'zod'
import { chapters } from '../data/course'
import type { Concept, Difficulty } from './catalog'
import { diagramSchema, type Diagram } from './diagram'

export const providers = {
  OpenAI: {
    url: 'https://api.openai.com/v1/chat/completions',
    model: 'gpt-5.4-mini',
  },
  'Google Gemini': {
    url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    model: 'gemini-3.8-flash',
  },
  OpenRouter: {
    url: 'https://openrouter.ai/api/v1/chat/completions',
    model: 'openai/gpt-5.4-mini',
  },
}
export type Credentials = { provider: keyof typeof providers; model: string; key: string }

// Keep credentials out of persisted stores, URLs, errors and diagram data.
let credentials: Credentials | undefined
export function getCredentials() {
  return credentials
}
export function setCredentials(value?: Credentials) {
  credentials = value
}

const instructions =
  `Teach this concept using a concrete worked example in 4-6 animated diagram steps.
Show how it is built, what changes internally and how data or control flows. Reveal one change
per step. Give each step a complete scene, reusing IDs and positions of unchanged parts.
Use 1-2 short sentences per caption, brief labels, a highlight and at least one animation per step.
Use distinct positions in a 3 by 3 grid with x and y percentages 0, 50, 100, origin top left.
Prefer 2-5 elements. Connect nearby parts. Give nodes and connections distinct IDs within a step.
Use node IDs as from/to, and node or connection IDs as highlights and animation targets.
One animation per animated target. Use pop, slide, fade or pulse on nodes and draw, flow, fade
or pulse on connections. Times are milliseconds. Return ONLY a JSON object matching this schema:
` + JSON.stringify(z.toJSONSchema(diagramSchema))

export class GenerationError extends Error {}

function providerError(status: number) {
  if (status === 402)
    return 'Your provider reported insufficient credits. Check your balance or key limit.'
  if (status === 401 || status === 403)
    return 'Check your API key and model access for this provider.'
  if (status === 429)
    return 'Your provider’s request or usage limit was reached. Check your quota or try later.'
  if (status === 400 || status === 404)
    return 'Check the model name and whether it supports JSON chat responses.'
  return 'Your provider couldn’t complete this request. Please try again later.'
}

export async function generateDiagram(
  concept: Concept,
  difficulty: Difficulty,
  auth: Credentials,
  signal: AbortSignal,
): Promise<Diagram> {
  const chapter = chapters[concept.chapterId - 1]
  const request = JSON.stringify({
    chapter: chapter.title,
    goal: chapter.goal,
    scope: concept.kind,
    topic: concept.name,
    context: concept.context,
    difficulty,
  })
  let correction = ''
  for (let attempt = 0; attempt < 2; attempt++) {
    signal.throwIfAborted()
    const timeout = AbortSignal.timeout(90000)
    try {
      const response = await fetch(providers[auth.provider].url, {
        method: 'POST',
        signal: AbortSignal.any([signal, timeout]),
        credentials: 'omit',
        cache: 'no-store',
        redirect: 'error',
        referrerPolicy: 'no-referrer',
        headers: { Authorization: 'Bearer ' + auth.key, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: auth.model,
          response_format: { type: 'json_object' },
          provider: auth.provider === 'OpenRouter' ? { require_parameters: true } : undefined,
          messages: [
            { role: 'system', content: instructions + correction },
            { role: 'user', content: request },
          ],
        }),
      })
      if (!response.ok) throw new GenerationError(providerError(response.status))
      const body = await response.json().catch(() => null)
      const content = body?.choices?.[0]?.message?.content
      let input: unknown
      if (typeof content === 'string' && content.length <= 200000) {
        try {
          input = JSON.parse(content)
        } catch {
          /* Invalid JSON gets one retry below. */
        }
      }
      const parsed = diagramSchema.safeParse(input)
      if (parsed.success) return parsed.data
      // Send only paths from our schema, never the provider's response or user data.
      const paths = parsed.error.issues.slice(0, 4).map((i) => i.path.join('.') || 'diagram')
      correction =
        '\nTry again from scratch. Check the schema carefully at ' + paths.join(', ') + '.'
    } catch (error) {
      signal.throwIfAborted()
      if (error instanceof GenerationError) throw error
      throw new GenerationError(
        timeout.aborted
          ? 'The provider took too long. Please try again.'
          : 'Couldn’t reach your provider. Check your connection and browser access, then try again.',
      )
    }
  }
  throw new GenerationError(
    'Lumi couldn’t draw a valid diagram after two attempts. Try again or choose another model.',
  )
}
