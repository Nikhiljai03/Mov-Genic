import { NextRequest, NextResponse } from 'next/server'

const TMDB_BASE_URL = 'https://api.themoviedb.org/3'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get('query')
  const page = searchParams.get('page') || '1'
  const genre = searchParams.get('genre')
  const year = searchParams.get('year')
  const sortBy = searchParams.get('sort_by') || 'popularity.desc'

  const apiKey = process.env.TMDB_API_KEY

  if (!apiKey) {
    return NextResponse.json({ error: 'TMDB API key not configured' }, { status: 500 })
  }

  try {
    let url: string

    if (query) {
      url = `${TMDB_BASE_URL}/search/movie?api_key=${apiKey}&query=${encodeURIComponent(query)}&page=${page}`
    } else {
      const params = new URLSearchParams({
        api_key: apiKey,
        page,
        sort_by: sortBy,
        include_adult: 'false',
        include_video: 'false',
      })

      if (genre) params.append('with_genres', genre)
      if (year) params.append('primary_release_year', year)

      url = `${TMDB_BASE_URL}/discover/movie?${params.toString()}`
    }

    const response = await fetch(url)
    const data = await response.json()

    return NextResponse.json(data)
  } catch (error) {
    console.error('TMDB API error:', error)
    return NextResponse.json({ error: 'Failed to fetch movies' }, { status: 500 })
  }
}
