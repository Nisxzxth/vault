import mongoose, { Schema, Document } from 'mongoose'

export interface ITask extends Document {
  text: string
  done: boolean
  category: 'work' | 'personal'
  week: string
  createdAt: Date
  updatedAt: Date
}

const TaskSchema = new Schema<ITask>(
  {
    text: { type: String, required: true },
    done: { type: Boolean, default: false },
    category: { type: String, enum: ['work', 'personal'], default: 'personal' },
    week: { type: String, default: '' },
  },
  { timestamps: true }
)

export const Task =
  mongoose.models.Task || mongoose.model<ITask>('Task', TaskSchema)
