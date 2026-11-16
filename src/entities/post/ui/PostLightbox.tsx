import { useTranslation } from 'react-i18next'
import { Modal } from '@/shared/ui/Modal'
import type { PostImage } from '../model/types'
import { PostCarousel } from './PostCarousel'

type PostLightboxProps = {
  images: PostImage[]
  open: boolean
  startIndex?: number
  onClose: () => void
}

export function PostLightbox({ images, open, startIndex = 0, onClose }: PostLightboxProps) {
  const { t } = useTranslation('post')
  return (
    <Modal open={open} onClose={onClose} variant="fullscreen" aria-label={t('post.lightboxLabel')}>
      <PostCarousel images={images} startIndex={startIndex} />
    </Modal>
  )
}
