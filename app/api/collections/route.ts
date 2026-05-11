import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Collection } from '@/lib/models/Collection'
import { Bookmark } from '@/lib/models/Bookmark'

export async function GET() {
  try {
    await connectDB()
    const collections = await Collection.find().sort({ createdAt: -1 })

    // Attach live bookmark counts
    const withCounts = await Promise.all(
      collections.map(async (col) => {
        const bookmarkCount = await Bookmark.countDocuments({ collectionId: col._id })
        return { ...col.toObject(), bookmarkCount }
      })
    )

    return NextResponse.json(withCounts)
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to fetch collections' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB()
    const body = await req.json()
    const collection = await Collection.create(body)
    return NextResponse.json({ ...collection.toObject(), bookmarkCount: 0 }, { status: 201 })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to create collection' }, { status: 500 })
  }
}
