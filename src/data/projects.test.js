import { describe, expect, it } from 'vitest'
import { projects } from './projects'

const isValidLink = (url) => url === '#' || /^https:\/\/\S+$/.test(url)

describe('datos de proyectos', () => {
  it('contiene al menos un proyecto', () => {
    expect(projects.length).toBeGreaterThan(0)
  })

  it('cada proyecto tiene un id único', () => {
    const ids = projects.map((project) => project.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(projects)('$id tiene los campos obligatorios', (project) => {
    expect(project.title).toBeTruthy()
    expect(project.description).toBeTruthy()
    expect(project.image).toBeTruthy()
    expect(Array.isArray(project.tech)).toBe(true)
    expect(project.tech.length).toBeGreaterThan(0)
  })

  it.each(projects)('$id usa enlaces https o el marcador "#"', (project) => {
    expect(isValidLink(project.previewUrl)).toBe(true)
    expect(isValidLink(project.githubUrl)).toBe(true)
  })

  it('hay al menos un proyecto marcado como principal', () => {
    expect(projects.some((project) => project.isMainProject)).toBe(true)
  })
})
