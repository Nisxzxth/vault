'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, Circle, Trash2, Plus, Calendar, Hash, Check } from 'lucide-react'

type Category = 'work' | 'personal'

interface Task {
  _id: string
  text: string
  done: boolean
  category: Category
  week: string
}

function getWeekKey(): string {
  const d = new Date()
  const jan1 = new Date(d.getFullYear(), 0, 1)
  const week = Math.ceil(((d.getTime() - jan1.getTime()) / 86400000 + jan1.getDay() + 1) / 7)
  return `${d.getFullYear()}-W${week}`
}

export default function TasksTab() {
  const [category, setCategory] = useState<Category>('personal')
  const [tasks, setTasks] = useState<Task[]>([])
  const [input, setInput] = useState('')

  const fetchTasks = useCallback(async () => {
    const res = await fetch(`/api/tasks?category=${category}&week=${getWeekKey()}`)
    setTasks(await res.json())
  }, [category])

  useEffect(() => { fetchTasks() }, [fetchTasks])

  const addTask = async () => {
    const text = input.trim()
    if (!text) return
    await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, category, week: getWeekKey() }),
    })
    setInput('')
    fetchTasks()
  }

  const toggleTask = async (id: string, done: boolean) => {
    await fetch(`/api/tasks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ done: !done }),
    })
    fetchTasks()
  }

  const deleteTask = async (id: string) => {
    await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
    fetchTasks()
  }

  const pending = tasks.filter((t) => !t.done)
  const done = tasks.filter((t) => t.done)
  const progress = tasks.length > 0 ? (done.length / tasks.length) * 100 : 0

  const today = new Date().toLocaleDateString('en', {
    weekday: 'long', month: 'long', day: 'numeric',
  })

  return (
    <div className="max-w-3xl mx-auto px-6 pt-10 pb-32 relative z-10">
      {/* Header */}
      <header className="mb-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 bg-[#F7F6F3] rounded-lg text-[#37352F]">
                <Calendar size={20} />
              </div>
              <span className="text-[12px] font-bold text-[#ACABA9] uppercase tracking-widest">To-Do List</span>
            </div>
            <h1 className="text-4xl font-bold text-[#37352F] tracking-tight">{today}</h1>
            <div className="flex items-center gap-4 mt-3">
              <p className="text-[14px] text-[#787774]">
                <span className="font-bold text-[#37352F]">{pending.length}</span> tasks remaining
              </p>
              <div className="h-4 w-[1px] bg-[#EDEDEB]" />
              <div className="flex items-center gap-2">
                 <div className="w-20 h-1.5 bg-[#F7F6F3] rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      className="h-full bg-green-500"
                    />
                 </div>
                 <span className="text-[11px] font-bold text-[#ACABA9]">{Math.round(progress)}%</span>
              </div>
            </div>
          </div>

          <div className="flex p-1 bg-[#F7F6F3] rounded-xl border border-[#EDEDEB]">
            {(['personal', 'work'] as Category[]).map((c) => (
              <button key={c} onClick={() => setCategory(c)}
                className={`px-5 py-1.5 rounded-lg text-[12px] font-bold transition-all
                  ${category === c ? 'bg-white shadow-sm text-[#37352F]' : 'text-[#787774] hover:text-[#37352F]'}`}>
                {c.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Input Block */}
      <div className="relative mb-8 group">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#ACABA9] group-focus-within:text-[#37352F] transition-colors">
          <Plus size={18} />
        </div>
        <input
          className="w-full bg-[#F7F6F3] border border-transparent focus:bg-white focus:border-[#EDEDEB] focus:shadow-sm rounded-2xl text-[#37352F] font-sans text-[15px] pl-12 pr-24 py-4 outline-none transition-all placeholder:text-[#ACABA9]"
          placeholder="What needs to be done?"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addTask()}
        />
        <button 
          onClick={addTask}
          className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 bg-[#37352F] text-white rounded-xl font-bold text-[12px] hover:bg-[#47453F] transition-all"
        >
          Add Task
        </button>
      </div>

      {/* Pending List */}
      <div className="space-y-1">
        <AnimatePresence mode="popLayout">
          {pending.map((t) => (
            <TaskRow key={t._id} task={t} onToggle={toggleTask} onDelete={deleteTask} />
          ))}
        </AnimatePresence>
      </div>

      {/* Completed Section */}
      {done.length > 0 && (
        <div className="mt-10">
          <div className="flex items-center gap-3 mb-4">
             <div className="flex items-center gap-1.5 px-2 py-1 bg-[#F7F6F3] rounded text-[10px] font-bold text-[#ACABA9] uppercase tracking-wider">
               <Check size={12} /> Completed
             </div>
             <div className="flex-1 h-[1px] bg-[#F1F1EF]" />
          </div>
          <div className="space-y-1 opacity-60">
            {done.map((t) => (
              <TaskRow key={t._id} task={t} onToggle={toggleTask} onDelete={deleteTask} />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {tasks.length === 0 && (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20 bg-[#F7F6F3]/30 border-2 border-dashed border-[#EDEDEB] rounded-3xl"
        >
          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-[#ACABA9] shadow-sm mb-4">
            <Check size={24} />
          </div>
          <p className="text-[14px] font-medium text-[#ACABA9]">All caught up!</p>
        </motion.div>
      )}
    </div>
  )
}

function TaskRow({ task, onToggle, onDelete }: {
  task: Task; onToggle: (id: string, done: boolean) => void; onDelete: (id: string) => void
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10 }}
      className={`group flex items-center gap-3 px-4 py-3 rounded-xl border border-transparent transition-all
        ${task.done ? 'hover:bg-[#F7F6F3]/50' : 'hover:bg-[#F7F6F3] hover:border-[#EDEDEB]'}
      `}
    >
      <button
        onClick={() => onToggle(task._id, task.done)}
        className={`w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 transition-all
          ${task.done ? 'bg-green-500 border-green-500' : 'border-[#D3D2CE] bg-white group-hover:border-[#ACABA9]'}`}
      >
        {task.done && <Check size={12} className="text-white" />}
      </button>

      <span className={`flex-1 text-[15px] font-medium transition-all ${task.done ? 'line-through text-[#ACABA9]' : 'text-[#37352F]'}`}>
        {task.text}
      </span>

      <button
        onClick={() => onDelete(task._id)}
        className="opacity-0 group-hover:opacity-100 p-2 text-[#ACABA9] hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
      >
        <Trash2 size={14} />
      </button>
    </motion.div>
  )
}