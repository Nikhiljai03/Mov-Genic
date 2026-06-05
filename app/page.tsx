'use client'

import { useState, useCallback, useDeferredValue } from 'react'
import { SearchFilters } from '@/components/search-filters'
import { MovieGrid } from '@/components/movie-grid'
import { Film, Sparkles } from 'lucide-react'

export default function MoviesPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [genre, setGenre] = useState('')
  const [year, setYear] = useState('')
  const [sortBy, setSortBy] = useState('popularity.desc')

  const deferredSearch = useDeferredValue(searchQuery)

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query)
  }, [])

  const handleGenreChange = useCallback((value: string) => {
    setGenre(value === 'all' ? '' : value)
  }, [])

  const handleYearChange = useCallback((value: string) => {
    setYear(value === 'all' ? '' : value)
  }, [])

  const handleSortChange = useCallback((value: string) => {
    setSortBy(value)
  }, [])

  return (
    <main className="min-h-screen bg-background relative overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none">
        {/* Gradient orbs */}
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-accent/10 rounded-full blur-[100px] animate-float" style={{ animationDelay: '1.5s' }} />
        
        {/* Grid pattern */}
        <div 
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '60px 60px'
          }}
        />
      </div>
      
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          {/* Logo and title */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4 animate-fade-in">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-primary to-accent rounded-xl blur opacity-50 group-hover:opacity-75 transition-opacity" />
                <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <Film className="w-6 h-6 text-primary-foreground" />
                </div>
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">
                  <span className="gradient-text">MovieFlix</span>
                </h1>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-primary" />
                  Discover your next favorite film
                </p>
              </div>
            </div>
            
            {/* Stats badge */}
            <div className="hidden sm:flex items-center gap-2 glass px-4 py-2 rounded-full animate-slide-in-right">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs text-muted-foreground">Powered by TMDB</span>
            </div>
          </div>
          
          {/* Search and filters */}
          <div className="animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <SearchFilters
              onSearch={handleSearch}
              onGenreChange={handleGenreChange}
              onYearChange={handleYearChange}
              onSortChange={handleSortChange}
              searchQuery={searchQuery}
              selectedGenre={genre}
              selectedYear={year}
              selectedSort={sortBy}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <MovieGrid
          searchQuery={deferredSearch}
          genre={genre}
          year={year}
          sortBy={sortBy}
        />
      </div>

      {/* Footer */}
      <footer className="relative border-t border-border/50 py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/50 to-accent/50 flex items-center justify-center">
                <Film className="w-4 h-4 text-foreground" />
              </div>
              <span className="text-sm font-medium gradient-text">MovieFlix</span>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              Data provided by{' '}
              <a
                href="https://www.themoviedb.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:text-primary/80 transition-colors hover:underline underline-offset-4"
              >
                The Movie Database
              </a>
            </p>
          </div>
        </div>
      </footer>
    </main>
  )
}
