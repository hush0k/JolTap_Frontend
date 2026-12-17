import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { useState } from 'react'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { describe, expect, it, vi } from 'vitest'
import { registerLocales } from '../locales'
import type { PhotoData } from '../model/types'
import { PhotoStep } from './PhotoStep'

// jsdom cannot decode or draw images: the browser-side conversion is covered by prepareImage.test
vi.mock('@/shared/lib', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/shared/lib')>()),
  prepareImage: async (file: File) => file,
}))

const i18n = createInstance()
void i18n.use(initReactI18next).init({
  lng: 'ru',
  resources: { ru: { register: registerLocales.ru } },
  interpolation: { escapeValue: false },
})

const MB = 1024 * 1024

function Controlled({ onNext = vi.fn(), onChange }: { onNext?: () => void; onChange?: (value: PhotoData) => void }) {
  const [value, setValue] = useState<PhotoData | null>(null)
  return (
    <PhotoStep
      value={value}
      onChange={(next) => {
        setValue(next)
        onChange?.(next)
      }}
      onNext={onNext}
    />
  )
}

const renderStep = (ui: React.ReactElement) => render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>)

const fileInput = (container: HTMLElement) => container.querySelector('input[type="file"]') as HTMLInputElement

function makeFile(name: string, type: string, size = 1 * MB) {
  const file = new File(['x'], name, { type })
  Object.defineProperty(file, 'size', { value: size })
  return file
}

describe('PhotoStep', () => {
  it('offers upload or skip before a photo is chosen', () => {
    renderStep(<Controlled />)
    expect(screen.getByRole('button', { name: 'Загрузить фото' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Пропустить' })).toBeInTheDocument()
  })

  it('accepts a photo, shows it as added and offers to continue', async () => {
    const onChange = vi.fn()
    const { container } = renderStep(<Controlled onChange={onChange} />)
    const file = makeFile('me.jpg', 'image/jpeg')
    await userEvent.upload(fileInput(container), file)
    expect(await screen.findByText('Фото добавлено')).toBeInTheDocument()
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ file }))
    expect(screen.getByRole('button', { name: 'Далее' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Выбрать другое фото' })).toBeInTheDocument()
  })

  it('rejects a file that is not a photo', async () => {
    const onChange = vi.fn()
    const { container } = renderStep(<Controlled onChange={onChange} />)
    // applyAccept: false, чтобы пользователь мог выбрать не-картинку и увидеть ошибку
    const user = userEvent.setup({ applyAccept: false })
    await user.upload(fileInput(container), makeFile('notes.txt', 'text/plain'))
    expect(screen.getByRole('alert')).toHaveTextContent('Это не фото — выбери JPG, PNG или HEIC')
    expect(screen.queryByText('Фото добавлено')).not.toBeInTheDocument()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('rejects a photo bigger than 10 MB', async () => {
    const onChange = vi.fn()
    const { container } = renderStep(<Controlled onChange={onChange} />)
    await userEvent.upload(fileInput(container), makeFile('huge.jpg', 'image/jpeg', 11 * MB))
    expect(screen.getByRole('alert')).toHaveTextContent('Фото больше 10 МБ — выбери поменьше')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('accepts a HEIC photo recognized by its extension', async () => {
    const onChange = vi.fn()
    const { container } = renderStep(<Controlled onChange={onChange} />)
    await userEvent.upload(fileInput(container), makeFile('IMG_0001.HEIC', ''))
    expect(await screen.findByText('Фото добавлено')).toBeInTheDocument()
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('goes to the next step when the user skips the photo', async () => {
    const onNext = vi.fn()
    renderStep(<Controlled onNext={onNext} />)
    await userEvent.click(screen.getByRole('button', { name: 'Пропустить' }))
    expect(onNext).toHaveBeenCalledTimes(1)
  })

  it('goes to the next step after a photo is chosen', async () => {
    const onNext = vi.fn()
    const { container } = renderStep(<Controlled onNext={onNext} />)
    await userEvent.upload(fileInput(container), makeFile('me.png', 'image/png'))
    await userEvent.click(await screen.findByRole('button', { name: 'Далее' }))
    expect(onNext).toHaveBeenCalledTimes(1)
  })
})
