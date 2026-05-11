import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Note } from '@/lib/models/Note'

export async function GET(req: NextRequest) {
  try {
    await connectDB()
    const category = new URL(req.url).searchParams.get('category')
    const query = category ? { category } : {}
    const notes = await Note.find(query).sort({ updatedAt: -1 })
    return NextResponse.json(notes)
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to fetch notes' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB()
    const body = await req.json()
    const note = await Note.create(body)
    return NextResponse.json(note, { status: 201 })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to create note' }, { status: 500 })
  }
}
