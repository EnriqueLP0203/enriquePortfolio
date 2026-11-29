import { describe, expect, it } from 'vitest'
import { skills } from './skills'

describe('datos de habilidades', () => {
  it('cada categoría tiene un id único', () => {
    const ids = skills.map((category) => category.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('incluye la categoría inicial "frontend" que usa SkillsShowcase', () => {
    expect(skills.some((category) => category.id === 'frontend')).toBe(true)
  })

  it.each(skills)('la categoría $id tiene elementos con nombre e ícono', (category) => {
    expect(category.title).toBeTruthy()
    expect(category.items.length).toBeGreaterThan(0)
    for (const item of category.items) {
      expect(item.name).toBeTruthy()
      expect(item.icon).toBeTruthy()
    }
  })
})
