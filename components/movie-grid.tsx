'use client'

import { useEffect, useRef } from 'react'
import useSWRInfinite from 'swr/infinite'
import { MovieCard, MovieCardSkeleton } from '@/components/movie-card'
import { Movie, TMDBResponse } from '@/lib/tmdb'
import { Film, Loader2 } from 'lucide-react'

interface MovieGridProps {
  searchQuery: string
  genre: string
  year: string
  sortBy: string
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function MovieGrid({ searchQuery, genre, year, sortBy }: MovieGridProps) {
  const observerRef = useRef<IntersectionObserver | null>(null)
  const loadMoreRef = useRef<HTMLDivElement | null>(null)

  const getKey = (pageIndex: number, previousPageData: TMDBResponse | null) => {
    if (previousPageData && pageIndex >= previousPageData.total_pages) return null

    const params = new URLSearchParams({
      page: (pageIndex + 1).toString(),
    })

    if (searchQuery) params.set('query', searchQuery)
    if (genre) params.set('genre', genre)
    if (year) params.set('year', year)
    if (sortBy) params.set('sort_by', sortBy)

    return `/api/movies?${params.toString()}`
  }

  const { data, error, size, setSize, isValidating, isLoading } = useSWRInfinite<TMDBResponse>(
    getKey,
    fetcher,
    {
      revalidateFirstPage: false,
      revalidateOnFocus: false,
    }
  )

  const movies = data ? data.flatMap((page) => page.results || []) : []
  const isLoadingMore = isValidating && data && data.length === size
  const isEmpty = data?.[0]?.results?.length === 0
  const isReachingEnd = data && data[data.length - 1]?.page >= data[data.length - 1]?.total_pages
  const totalResults = data?.[0]?.total_results || 0

  // Infinite scroll observer
  useEffect(() => {
    if (observerRef.current) observerRef.current.disconnect()

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isValidating && !isReachingEnd) {
          setSize(size + 1)
        }
      },
      { threshold: 0.1 }
    )

    if (loadMoreRef.current) {
      observerRef.current.observe(loadMoreRef.current)
    }

    return () => {
      if (observerRef.current) observerRef.current.disconnect()
    }
  }, [isValidating, isReachingEnd, setSize, size])

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4 animate-fade-in">
        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
          <X className="w-8 h-8 text-destructive" />
        </div>
        <p className="text-destructive font-medium">Failed to load movies</p>
        <p className="text-sm text-muted-foreground">Please check your connection and try again</p>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Results count skeleton */}
        <div className="h-6 w-48 rounded animate-shimmer" />
        
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
          {Array.from({ length: 18 }).map((_, i) => (
            <MovieCardSkeleton key={i} index={i} />
          ))}
        </div>
      </div>
    )
  }

  if (isEmpty) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-6 animate-fade-in">
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-muted/50 flex items-center justify-center">
            <Film className="w-12 h-12 text-muted-foreground" />
          </div>
          <div className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
            <span className="text-lg">?</span>
          </div>
        </div>
        <div className="text-center space-y-2">
          <p className="text-xl font-semibold text-foreground">No movies found</p>
          <p className="text-muted-foreground max-w-md">
            Try adjusting your search query or filters to discover more movies
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Results count */}
      <div className="flex items-center justify-between animate-fade-in">
        <p className="text-sm text-muted-foreground">
          Showing <span className="font-semibold text-foreground">{movies.length.toLocaleString()}</span> of{' '}
          <span className="font-semibold text-foreground">{totalResults.toLocaleString()}</span> movies
        </p>
      </div>
      
      {/* Movie Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
        {movies.map((movie: Movie, index: number) => (
          <MovieCard key={`${movie.id}-${index}`} movie={movie} index={index} />
        ))}
      </div>

      {/* Load more trigger */}
      <div ref={loadMoreRef} className="flex flex-col items-center py-12">
        {isLoadingMore && (
          <div className="flex flex-col items-center gap-4 animate-fade-in">
            <div className="relative">
              <div className="w-12 h-12 rounded-full border-2 border-muted" />
              <div className="absolute inset-0 w-12 h-12 rounded-full border-2 border-transparent border-t-primary animate-spin" />
            </div>
            <p className="text-sm text-muted-foreground">Loading more movies...</p>
          </div>
        )}
        {isReachingEnd && movies.length > 0 && (
          <div className="flex flex-col items-center gap-3 animate-fade-in">
            <div className="w-16 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
            <p className="text-sm text-muted-foreground">{"You've explored all movies"}</p>
            <div className="w-16 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
          </div>
        )}
      </div>
    </div>
  )
}

function X({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  )
}
