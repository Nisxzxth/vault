import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Collection } from '@/lib/models/Collection'
import { Bookmark } from '@/lib/models/Bookmark'

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    const body = await req.json()
    const collection = await Collection.findByIdAndUpdate(params.id, body, { new: true })
    if (!collection) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(collection)
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to update collection' }, { status: 500 })
  }
}

export async function DELETE(
  _: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    // Also null-out bookmarks that belonged to this collection
    await Bookmark.updateMany({ collectionId: params.id }, { collectionId: null })
    await Collection.findByIdAndDelete(params.id)
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to delete collection' }, { status: 500 })
  }
}
