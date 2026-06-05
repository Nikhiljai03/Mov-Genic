'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import Image from 'next/image'
import { Movie, getImageUrl, getGenreName, getYouTubeEmbedUrl, MovieVideo } from '@/lib/tmdb'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Star, Play, Calendar, Info, X } from 'lucide-react'

interface MovieCardProps {
  movie: Movie
  index?: number
}

export function MovieCard({ movie, index = 0 }: MovieCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [trailer, setTrailer] = useState<MovieVideo | null>(null)
  const [loadingTrailer, setLoadingTrailer] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const handleMouseEnter = useCallback(async () => {
    hoverTimeoutRef.current = setTimeout(async () => {
      setIsHovered(true)
      if (!trailer && !loadingTrailer) {
        setLoadingTrailer(true)
        try {
          const res = await fetch(`/api/movies/${movie.id}/videos`)
          const data = await res.json()
          if (data.results && data.results.length > 0) {
            setTrailer(data.results[0])
          }
        } catch (error) {
          console.error('Failed to fetch trailer:', error)
        } finally {
          setLoadingTrailer(false)
        }
      }
    }, 400)
  }, [movie.id, trailer, loadingTrailer])

  const handleMouseLeave = useCallback(() => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current)
    }
    setIsHovered(false)
  }, [])

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current)
      }
    }
  }, [])

  const year = movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A'
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'
  const ratingNum = movie.vote_average || 0

  // Stagger animation delay based on index
  const staggerDelay = Math.min(index % 6, 5) * 0.05

  return (
    <>
      <div
        className="group relative rounded-xl overflow-hidden bg-card hover-lift card-shine opacity-0 animate-fade-in-up"
        style={{ animationDelay: `${staggerDelay}s`, animationFillMode: 'forwards' }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* Poster Image */}
        <div className="aspect-[2/3] relative">
          {movie.poster_path ? (
            <Image
              src={getImageUrl(movie.poster_path, 'w500')}
              alt={movie.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-110"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            />
          ) : (
            <div className="w-full h-full bg-muted flex items-center justify-center">
              <span className="text-muted-foreground">No Image</span>
            </div>
          )}

          {/* Gradient overlay - always visible but stronger on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent opacity-60 group-hover:opacity-90 transition-opacity duration-300" />

          {/* Hover Content Overlay */}
          <div
            className={`absolute inset-0 flex flex-col justify-end p-4 transition-all duration-300 ${
              isHovered ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {/* Trailer Preview */}
            {isHovered && trailer && (
              <div className="absolute inset-0 z-10">
                <iframe
                  src={getYouTubeEmbedUrl(trailer.key)}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}

            {/* Loading state for trailer */}
            {isHovered && loadingTrailer && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/60 z-10">
                <div className="relative w-12 h-12">
                  <div className="absolute inset-0 rounded-full border-2 border-primary/30" />
                  <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-primary animate-spin" />
                </div>
              </div>
            )}

            {/* Play button if no trailer */}
            {isHovered && !trailer && !loadingTrailer && (
              <div className="absolute inset-0 flex items-center justify-center z-10">
                <button 
                  onClick={() => setShowModal(true)}
                  className="w-16 h-16 rounded-full bg-primary/90 backdrop-blur-sm flex items-center justify-center transform hover:scale-110 transition-transform duration-200 animate-pulse-glow"
                >
                  <Play className="w-7 h-7 text-primary-foreground ml-1" fill="currentColor" />
                </button>
              </div>
            )}
          </div>

          {/* Rating Badge */}
          <div className={`absolute top-3 right-3 flex items-center gap-1.5 glass px-2.5 py-1.5 rounded-full transition-transform duration-300 ${isHovered ? 'scale-0' : 'scale-100'}`}>
            <Star className={`w-3.5 h-3.5 ${ratingNum >= 7 ? 'text-primary fill-primary' : ratingNum >= 5 ? 'text-yellow-500 fill-yellow-500' : 'text-muted-foreground fill-muted-foreground'}`} />
            <span className="text-xs font-bold text-foreground">{rating}</span>
          </div>

          {/* Quick Info Button */}
          <button 
            onClick={() => setShowModal(true)}
            className={`absolute top-3 left-3 glass p-2 rounded-full transition-all duration-300 hover:bg-primary/20 ${isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'}`}
          >
            <Info className="w-4 h-4 text-foreground" />
          </button>
        </div>

        {/* Card Content */}
        <div className="p-4 space-y-3 relative">
          {/* Accent line */}
          <div className="absolute top-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
          
          <h3 className="font-semibold text-sm text-foreground line-clamp-1 group-hover:text-primary transition-colors duration-200">
            {movie.title}
          </h3>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Calendar className="w-3.5 h-3.5" />
              <span>{year}</span>
            </div>
            
            {/* Rating bar */}
            <div className="flex items-center gap-1.5">
              <div className="w-12 h-1 rounded-full bg-muted overflow-hidden">
                <div 
                  className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
                  style={{ width: `${(ratingNum / 10) * 100}%` }}
                />
              </div>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-1.5">
            {movie.genre_ids.slice(0, 2).map((genreId) => (
              <Badge 
                key={genreId} 
                variant="secondary" 
                className="text-[10px] px-2 py-0.5 bg-secondary/80 hover:bg-primary/20 transition-colors"
              >
                {getGenreName(genreId)}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {/* Modal for movie details */}
      {showModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-fade-in"
          onClick={() => setShowModal(false)}
        >
          <div 
            className="relative max-w-2xl w-full glass-card rounded-2xl overflow-hidden animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full glass hover:bg-primary/20 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="flex flex-col md:flex-row">
              {/* Poster */}
              <div className="relative w-full md:w-1/3 aspect-[2/3] md:aspect-auto">
                {movie.poster_path && (
                  <Image
                    src={getImageUrl(movie.poster_path, 'w500')}
                    alt={movie.title}
                    fill
                    className="object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-card via-transparent to-transparent" />
              </div>
              
              {/* Content */}
              <div className="p-6 md:w-2/3 space-y-4">
                <div>
                  <h2 className="text-2xl font-bold gradient-text">{movie.title}</h2>
                  <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {year}
                    </span>
                    <span className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-primary fill-primary" />
                      {rating}
                    </span>
                  </div>
                </div>
                
                <p className="text-sm text-muted-foreground leading-relaxed line-clamp-4">
                  {movie.overview || 'No description available.'}
                </p>
                
                <div className="flex flex-wrap gap-2">
                  {movie.genre_ids.map((genreId) => (
                    <Badge key={genreId} className="bg-primary/20 text-primary hover:bg-primary/30">
                      {getGenreName(genreId)}
                    </Badge>
                  ))}
                </div>
                
                {trailer && (
                  <a
                    href={`https://www.youtube.com/watch?v=${trailer.key}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 transition-colors"
                  >
                    <Play className="w-4 h-4" fill="currentColor" />
                    Watch Trailer
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export function MovieCardSkeleton({ index = 0 }: { index?: number }) {
  const staggerDelay = Math.min(index % 6, 5) * 0.05
  
  return (
    <div 
      className="rounded-xl overflow-hidden bg-card opacity-0 animate-fade-in"
      style={{ animationDelay: `${staggerDelay}s`, animationFillMode: 'forwards' }}
    >
      <div className="aspect-[2/3] w-full animate-shimmer" />
      <div className="p-4 space-y-3">
        <div className="h-4 w-3/4 rounded animate-shimmer" />
        <div className="h-3 w-1/2 rounded animate-shimmer" />
        <div className="flex gap-1.5">
          <div className="h-5 w-14 rounded-full animate-shimmer" />
          <div className="h-5 w-14 rounded-full animate-shimmer" />
        </div>
      </div>
    </div>
  )
}
