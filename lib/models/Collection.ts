import mongoose, { Schema, Document } from 'mongoose'

export interface ICollection extends Document {
  name: string
  emoji: string
  color: string
  category: 'work' | 'personal'
  createdAt: Date
  updatedAt: Date
}

const CollectionSchema = new Schema<ICollection>(
  {
    name: { type: String, required: true },
    emoji: { type: String, default: '📁' },
    color: { type: String, default: '#888888' },
    category: { type: String, enum: ['work', 'personal'], default: 'personal' },
  },
  { timestamps: true }
)

export const Collection =
  mongoose.models.Collection || mongoose.model<ICollection>('Collection', CollectionSchema)
