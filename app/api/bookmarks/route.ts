import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Bookmark } from '@/lib/models/Bookmark'

export async function GET(req: NextRequest) {
  try {
    await connectDB()
    const { searchParams } = new URL(req.url)
    const category = searchParams.get('category')
    const collectionId = searchParams.get('collectionId')

    const query: Record<string, unknown> = {}
    if (category) query.category = category
    if (collectionId !== null) {
      query.collectionId = collectionId === 'null' ? null : collectionId
    }

    const bookmarks = await Bookmark.find(query).sort({ createdAt: -1 })
    return NextResponse.json(bookmarks)
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to fetch bookmarks' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB()
    const body = await req.json()
    const bookmark = await Bookmark.create(body)
    return NextResponse.json(bookmark, { status: 201 })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to create bookmark' }, { status: 500 })
  }
}
