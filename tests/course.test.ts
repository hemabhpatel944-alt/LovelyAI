import { describe, expect, it } from 'vitest'
import { chapters, months } from '../src/data/course'
import { lessons, activities } from '../src/data/lessons'
import { videos } from '../src/data/videos'

describe('curriculum', () => {
  it('covers four weeks in each month', () => {
    expect(months).toHaveLength(4)
    months.forEach((_, index) =>
      expect(chapters.filter((c) => c.month === index).map((c) => c.week)).toEqual([1, 2, 3, 4]),
    )
  })
  for (const c of chapters)
    it(c.title, () => {
      const lesson = lessons[c.id]
      expect(activities(c.id).reduce((sum, a) => sum + a.hours, 0)).toBe(8)
      expect(lesson.quiz).toHaveLength(5)
      expect(lesson.project).toBeTruthy()
      expect(lesson.practice).toBeTruthy()
      for (const t of lesson.topics) {
        expect(new Set(t.resources).size).toBe(2)
        for (const name of t.resources) {
          const [id, title, channel] = videos[name]
          expect(id).toMatch(/^[a-zA-Z0-9_-]{11}$/)
          expect(title.length).toBeGreaterThan(5)
          expect(channel.length).toBeGreaterThan(2)
        }
      }
    })
})
