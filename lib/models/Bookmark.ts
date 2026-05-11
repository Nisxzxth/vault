import mongoose, { Schema, Document } from 'mongoose'

export interface IBookmark extends Document {
  title: string
  url: string
  description?: string
  tags: string[]
  category: 'work' | 'personal'
  collectionId: mongoose.Types.ObjectId | null
  favicon?: string
  createdAt: Date
  updatedAt: Date
}

const BookmarkSchema = new Schema<IBookmark>(
  {
    title: { type: String, default: '' },
    url: { type: String, required: true },
    description: { type: String, default: '' },
    tags: { type: [String], default: [] },
    category: { type: String, enum: ['work', 'personal'], default: 'personal' },
    collectionId: { type: Schema.Types.ObjectId, ref: 'Collection', default: null },
    favicon: { type: String, default: '' },
  },
  { timestamps: true }
)

export const Bookmark =
  mongoose.models.Bookmark || mongoose.model<IBookmark>('Bookmark', BookmarkSchema)
