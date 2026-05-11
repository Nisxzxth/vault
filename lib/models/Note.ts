import mongoose, { Schema, Document } from 'mongoose'

export interface INote extends Document {
  title: string
  content: string
  category: 'work' | 'personal'
  createdAt: Date
  updatedAt: Date
}

const NoteSchema = new Schema<INote>(
  {
    title: { type: String, required: true },
    content: { type: String, default: '' },
    category: { type: String, enum: ['work', 'personal'], default: 'personal' },
  },
  { timestamps: true }
)

export const Note =
  mongoose.models.Note || mongoose.model<INote>('Note', NoteSchema)
