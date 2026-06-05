'use client'

import { useState, useCallback } from 'react'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { GENRES } from '@/lib/tmdb'
import { Search, X, SlidersHorizontal, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface SearchFiltersProps {
  onSearch: (query: string) => void
  onGenreChange: (genre: string) => void
  onYearChange: (year: string) => void
  onSortChange: (sort: string) => void
  searchQuery: string
  selectedGenre: string
  selectedYear: string
  selectedSort: string
}

const currentYear = new Date().getFullYear()
const years = Array.from({ length: 50 }, (_, i) => currentYear - i)

const sortOptions = [
  { value: 'popularity.desc', label: 'Most Popular' },
  { value: 'vote_average.desc', label: 'Highest Rated' },
  { value: 'release_date.desc', label: 'Newest First' },
  { value: 'release_date.asc', label: 'Oldest First' },
  { value: 'revenue.desc', label: 'Highest Revenue' },
]

export function SearchFilters({
  onSearch,
  onGenreChange,
  onYearChange,
  onSortChange,
  searchQuery,
  selectedGenre,
  selectedYear,
  selectedSort,
}: SearchFiltersProps) {
  const [inputValue, setInputValue] = useState(searchQuery)
  const [isFocused, setIsFocused] = useState(false)

  const handleSearchSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      onSearch(inputValue)
    },
    [inputValue, onSearch]
  )

  const clearSearch = useCallback(() => {
    setInputValue('')
    onSearch('')
  }, [onSearch])

  const clearFilters = useCallback(() => {
    setInputValue('')
    onSearch('')
    onGenreChange('')
    onYearChange('')
    onSortChange('popularity.desc')
  }, [onSearch, onGenreChange, onYearChange, onSortChange])

  const hasActiveFilters = searchQuery || selectedGenre || selectedYear || selectedSort !== 'popularity.desc'
  const activeFilterCount = [searchQuery, selectedGenre, selectedYear, selectedSort !== 'popularity.desc' ? 'sort' : ''].filter(Boolean).length

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <form onSubmit={handleSearchSubmit} className="relative group">
        <div className={`absolute -inset-0.5 bg-gradient-to-r from-primary/50 via-accent/50 to-primary/50 rounded-xl opacity-0 blur transition-all duration-300 ${isFocused ? 'opacity-100' : 'group-hover:opacity-50'}`} />
        <div className="relative flex items-center">
          <Search className={`absolute left-4 w-5 h-5 transition-colors duration-200 ${isFocused ? 'text-primary' : 'text-muted-foreground'}`} />
          <Input
            type="text"
            placeholder="Search for movies..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className="pl-12 pr-12 h-14 text-base glass border-0 rounded-xl focus:ring-2 focus:ring-primary/50 transition-all duration-200 placeholder:text-muted-foreground/60"
          />
          {inputValue && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute right-4 p-1 rounded-full hover:bg-muted transition-colors"
            >
              <X className="w-4 h-4 text-muted-foreground hover:text-foreground" />
            </button>
          )}
        </div>
      </form>

      {/* Filters Row */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <SlidersHorizontal className="w-4 h-4" />
          <span className="hidden sm:inline">Filters</span>
        </div>

        <Select value={selectedGenre} onValueChange={onGenreChange}>
          <SelectTrigger className="w-[140px] glass border-0 rounded-lg hover:bg-muted/50 transition-colors">
            <SelectValue placeholder="Genre" />
          </SelectTrigger>
          <SelectContent className="glass-card border-border/50">
            <SelectItem value="all">All Genres</SelectItem>
            {GENRES.map((genre) => (
              <SelectItem key={genre.id} value={genre.id.toString()}>
                {genre.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={selectedYear} onValueChange={onYearChange}>
          <SelectTrigger className="w-[120px] glass border-0 rounded-lg hover:bg-muted/50 transition-colors">
            <SelectValue placeholder="Year" />
          </SelectTrigger>
          <SelectContent className="glass-card border-border/50 max-h-[300px]">
            <SelectItem value="all">All Years</SelectItem>
            {years.map((year) => (
              <SelectItem key={year} value={year.toString()}>
                {year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={selectedSort} onValueChange={onSortChange}>
          <SelectTrigger className="w-[160px] glass border-0 rounded-lg hover:bg-muted/50 transition-colors">
            <SelectValue placeholder="Sort by">
              {sortOptions.find(o => o.value === selectedSort)?.label || 'Sort by'}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="glass-card border-border/50">
            {sortOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="group/btn gap-2 text-muted-foreground hover:text-foreground hover:bg-destructive/10 rounded-lg transition-all duration-200"
          >
            <X className="w-4 h-4 group-hover/btn:rotate-90 transition-transform duration-200" />
            <span>Clear</span>
            {activeFilterCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] font-medium rounded-full bg-primary/20 text-primary">
                {activeFilterCount}
              </span>
            )}
          </Button>
        )}
      </div>
    </div>
  )
}
