import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Bookmark } from '@/lib/models/Bookmark'

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    const body = await req.json()
    const bookmark = await Bookmark.findByIdAndUpdate(
      params.id,
      { ...body, updatedAt: new Date() },
      { new: true }
    )
    if (!bookmark) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(bookmark)
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to update bookmark' }, { status: 500 })
  }
}

export async function DELETE(
  _: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    await Bookmark.findByIdAndDelete(params.id)
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to delete bookmark' }, { status: 500 })
  }
}
