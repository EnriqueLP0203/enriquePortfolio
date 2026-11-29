import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ProjectCard from './ProjectCard'

const baseProps = {
  title: 'Proyecto de prueba',
  description: 'Descripción sintética para pruebas',
  image: '/imagen-1.png',
  tech: ['React', 'Vite'],
}

describe('ProjectCard', () => {
  it('muestra título, descripción y tecnologías', () => {
    render(<ProjectCard {...baseProps} previewUrl="#" githubUrl="#" />)

    expect(screen.getByRole('heading', { name: 'Proyecto de prueba' })).toBeInTheDocument()
    expect(screen.getByText('Descripción sintética para pruebas')).toBeInTheDocument()
    expect(screen.getByText('React')).toBeInTheDocument()
    expect(screen.getByText('Vite')).toBeInTheDocument()
  })

  it('abre enlaces externos en una pestaña nueva de forma segura', () => {
    render(
      <ProjectCard
        {...baseProps}
        previewUrl="https://ejemplo.test"
        githubUrl="https://github.com/ejemplo/repo"
      />,
    )

    const preview = screen.getByRole('link', { name: 'Preview' })
    expect(preview).toHaveAttribute('href', 'https://ejemplo.test')
    expect(preview).toHaveAttribute('target', '_blank')
    expect(preview).toHaveAttribute('rel', expect.stringContaining('noopener'))

    expect(screen.getByRole('link', { name: 'View GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/ejemplo/repo',
    )
  })

  it('muestra un aviso cuando el proyecto no tiene vista previa y lo cierra con Escape', () => {
    render(<ProjectCard {...baseProps} previewUrl="#" githubUrl="#" />)

    fireEvent.click(screen.getByRole('button', { name: 'Preview' }))
    expect(screen.getByRole('dialog')).toHaveTextContent('Este proyecto no tiene una vista previa')

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('muestra un aviso cuando el repositorio no es público', () => {
    render(<ProjectCard {...baseProps} previewUrl="#" githubUrl="#" />)

    fireEvent.click(screen.getByRole('button', { name: 'View GitHub' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('solo muestra "Ver más" cuando hay más de una imagen', () => {
    const { rerender } = render(<ProjectCard {...baseProps} previewUrl="#" githubUrl="#" />)
    expect(screen.queryByRole('button', { name: 'Ver más' })).not.toBeInTheDocument()

    rerender(
      <ProjectCard
        {...baseProps}
        images={['/imagen-1.png', '/imagen-2.png']}
        previewUrl="#"
        githubUrl="#"
      />,
    )
    expect(screen.getByRole('button', { name: 'Ver más' })).toBeInTheDocument()
  })
})
