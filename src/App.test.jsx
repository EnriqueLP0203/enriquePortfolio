import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import App from './App'
import { projects } from './data/projects'

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )

describe('rutas de la aplicación', () => {
  it('la ruta / muestra la presentación y la navegación principal', () => {
    renderAt('/')

    expect(screen.getByText(/Enrique Castillo Rodriguez/i, { selector: 'h1' })).toBeInTheDocument()

    const nav = screen.getByRole('navigation', { name: 'Principal' })
    for (const label of ['About me', 'Skills', 'Projects', 'Contact']) {
      expect(nav).toHaveTextContent(label)
    }
  })

  it('la ruta / muestra solo los proyectos principales', () => {
    renderAt('/')

    const mainProjects = projects.filter((project) => project.isMainProject)
    for (const project of mainProjects) {
      expect(screen.getByRole('heading', { name: project.title })).toBeInTheDocument()
    }
  })

  it('el botón "View All Projects" lleva a /projects', () => {
    renderAt('/')

    fireEvent.click(screen.getByRole('button', { name: 'View All Projects' }))
    expect(screen.getByText('CODING PROJECTS')).toBeInTheDocument()
  })

  it('la ruta /projects lista todos los proyectos', () => {
    renderAt('/projects')

    expect(screen.getByText('CODING PROJECTS')).toBeInTheDocument()
    for (const project of projects) {
      expect(screen.getAllByText(project.title).length).toBeGreaterThan(0)
    }
  })
})
