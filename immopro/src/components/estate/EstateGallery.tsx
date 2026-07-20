'use client'

import { useState, useCallback, useEffect } from 'react'
import Image from 'next/image'
import { X, ChevronLeft, ChevronRight, Play, MapPin } from 'lucide-react'

interface MediaItem {
  id: string
  url: string
  alt?: string | null
  type: 'image' | 'video'
}

function getVideoEmbed(url: string): string | null {
  if (!url) return null
  const youtubeMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/)
  if (youtubeMatch) return `https://www.youtube.com/embed/${youtubeMatch[1]}`
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/)
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`
  return url
}

interface EstateGalleryProps {
  images: Array<{ id: string; url: string; alt?: string | null }>
  videoUrl?: string | null
  title: string
}

export default function EstateGallery({ images, videoUrl, title }: EstateGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const mediaItems: MediaItem[] = [
    ...images.map((img) => ({ id: img.id, url: img.url, alt: img.alt, type: 'image' as const })),
  ]
  if (videoUrl) {
    mediaItems.push({ id: 'video', url: videoUrl, alt: 'Video', type: 'video' as const })
  }

  const openLightbox = (index: number) => setActiveIndex(index)
  const closeLightbox = () => setActiveIndex(null)

  const goNext = useCallback(() => {
    if (activeIndex === null) return
    setActiveIndex((activeIndex + 1) % mediaItems.length)
  }, [activeIndex, mediaItems.length])

  const goPrev = useCallback(() => {
    if (activeIndex === null) return
    setActiveIndex((activeIndex - 1 + mediaItems.length) % mediaItems.length)
  }, [activeIndex, mediaItems.length])

  useEffect(() => {
    if (activeIndex === null) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox()
      if (e.key === 'ArrowRight') goNext()
      if (e.key === 'ArrowLeft') goPrev()
    }
    window.addEventListener('keydown', handler)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', handler)
      document.body.style.overflow = ''
    }
  }, [activeIndex, goNext, goPrev])

  if (mediaItems.length === 0) return null

  const singleItem = mediaItems.length === 1

  return (
    <>
      {/* Gallery grid */}
      <div className={`${singleItem ? '' : 'grid grid-cols-1 md:grid-cols-[1fr_400px] gap-3'} rounded-2xl overflow-hidden ${singleItem ? 'md:h-[500px]' : 'md:h-[500px]'}`}>
        {/* Primary / first item — large */}
        <div
          className={`relative ${singleItem ? 'w-full h-[300px] md:h-[500px]' : 'aspect-[4/3] md:h-full md:aspect-auto'} cursor-pointer group overflow-hidden`}
          onClick={() => openLightbox(0)}
        >
          {mediaItems[0].type === 'video' ? (
            <div className="w-full h-full bg-gray-900 flex items-center justify-center relative">
              <img
                src={`https://img.youtube.com/vi/${getVideoEmbed(mediaItems[0].url)?.split('/').pop()}/hqdefault.jpg`}
                alt={title}
                className="w-full h-full object-cover"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center">
                  <Play className="w-8 h-8 text-gray-900 ml-1" />
                </div>
              </div>
            </div>
          ) : (
            <Image
              src={mediaItems[0].url}
              alt={mediaItems[0].alt || title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              priority
            />
          )}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
        </div>

        {/* Smaller items */}
        {mediaItems.length > 1 && (
          <div className="grid grid-cols-2 auto-rows-fr gap-3 h-full">
            {mediaItems.slice(1, 5).map((item, i) => {
              const actualIndex = i + 1
              const isLastVisible = i === 3
              const hasMore = mediaItems.length > 5
              return (
                <div
                  key={item.id}
                  className="relative cursor-pointer group overflow-hidden rounded-lg"
                  onClick={() => openLightbox(actualIndex)}
                >
                  {item.type === 'video' ? (
                    <div className="w-full h-full bg-gray-900 flex items-center justify-center relative">
                      <img
                        src={`https://img.youtube.com/vi/${getVideoEmbed(item.url)?.split('/').pop()}/hqdefault.jpg`}
                        alt={item.alt || 'Video'}
                        className="w-full h-full object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <div className="w-10 h-10 bg-white/90 rounded-full flex items-center justify-center">
                          <Play className="w-5 h-5 text-gray-900 ml-0.5" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <Image
                      src={item.url}
                      alt={item.alt || title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  )}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                  {isLastVisible && hasMore && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <span className="text-white text-xl font-bold">+{mediaItems.length - 5}</span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {activeIndex !== null && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center">
          {/* Close */}
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 z-10 text-white/80 hover:text-white p-2"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Prev */}
          {mediaItems.length > 1 && (
            <button
              onClick={goPrev}
              className="absolute left-2 md:left-6 z-10 text-white/80 hover:text-white p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          {/* Content */}
          <div className="w-full max-w-5xl max-h-[85vh] px-12 flex items-center justify-center">
            {mediaItems[activeIndex].type === 'video' ? (
              <div className="w-full aspect-video">
                <iframe
                  src={getVideoEmbed(mediaItems[activeIndex].url) || ''}
                  className="w-full h-full rounded-lg"
                  allowFullScreen
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                />
              </div>
            ) : (
              <div className="relative w-full max-h-[80vh] aspect-[4/3]">
                <Image
                  key={activeIndex}
                  src={mediaItems[activeIndex].url}
                  alt={mediaItems[activeIndex].alt || title}
                  fill
                  className="object-contain"
                  sizes="(max-width: 1024px) 100vw, 80vw"
                />
              </div>
            )}
          </div>

          {/* Next */}
          {mediaItems.length > 1 && (
            <button
              onClick={goNext}
              className="absolute right-2 md:right-6 z-10 text-white/80 hover:text-white p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {/* Counter */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/60 text-sm">
            {activeIndex + 1} / {mediaItems.length}
          </div>
        </div>
      )}
    </>
  )
}
