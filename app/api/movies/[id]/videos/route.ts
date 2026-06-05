import { NextRequest, NextResponse } from 'next/server'

const TMDB_BASE_URL = 'https://api.themoviedb.org/3'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const apiKey = process.env.TMDB_API_KEY

  if (!apiKey) {
    return NextResponse.json({ error: 'TMDB API key not configured' }, { status: 500 })
  }

  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/movie/${id}/videos?api_key=${apiKey}`
    )
    const data = await response.json()

    // Filter for YouTube trailers
    const trailers = data.results?.filter(
      (video: { site: string; type: string }) =>
        video.site === 'YouTube' &&
        (video.type === 'Trailer' || video.type === 'Teaser')
    )

    return NextResponse.json({ results: trailers || [] })
  } catch (error) {
    console.error('TMDB Videos API error:', error)
    return NextResponse.json({ error: 'Failed to fetch videos' }, { status: 500 })
  }
}
