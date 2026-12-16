import { chapters } from '../data/course'
import { lessons } from '../data/lessons'

export const levels = ['Beginner', 'Intermediate', 'Advanced'] as const
export type Difficulty = (typeof levels)[number]
export type Concept = {
  key: string
  topicKey?: string
  chapterId: number
  kind: 'Chapter' | 'Topic' | 'Subtopic'
  name: string
  context: string
  difficulty: Difficulty
}

export const concepts = new Map<string, Concept>()
for (const chapter of chapters) {
  const topics = lessons[chapter.id].topics
  const common = {
    chapterId: chapter.id,
    difficulty: levels[Math.min(chapter.month, levels.length - 1)],
  }
  const key = String(chapter.id)
  concepts.set(key, {
    ...common,
    key,
    kind: 'Chapter',
    name: chapter.title,
    context: topics.map((t) => t.name + ' (' + t.subtopic + ')').join(', '),
  })
  topics.forEach((topic, index) => {
    const topicKey = key + '.' + index
    const context = topic.name + ' — ' + topic.subtopic + '. ' + topic.learn
    concepts.set(topicKey, {
      ...common,
      key: topicKey,
      topicKey,
      kind: 'Topic',
      name: topic.name,
      context,
    })
    const subKey = topicKey + '.sub'
    concepts.set(subKey, {
      ...common,
      key: subKey,
      topicKey,
      kind: 'Subtopic',
      name: topic.subtopic,
      context,
    })
  })
}

export const visualPath = (key: string, id?: string) =>
  '/visual/' + key + (id ? '?session=' + id : '')
