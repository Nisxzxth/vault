'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FileText, Plus, Search, Trash2, Edit3, Copy, Check, X, Clock, StickyNote } from 'lucide-react'

type Category = 'work' | 'personal'

interface Note {
  _id: string
  title: string
  content: string
  category: Category
  createdAt: string
  updatedAt: string
}

export default function NotesTab() {
  const [category, setCategory] = useState<Category>('personal')
  const [notes, setNotes] = useState<Note[]>([])
  const [showModal, setShowModal] = useState(false)
  const [editingNote, setEditingNote] = useState<Note | null>(null)
  const [viewingNote, setViewingNote] = useState<Note | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const fetchNotes = useCallback(async () => {
    const res = await fetch(`/api/notes?category=${category}`)
    setNotes(await res.json())
  }, [category])

  useEffect(() => { fetchNotes() }, [fetchNotes])

  const deleteNote = async (id: string) => {
    if (!confirm('Are you sure you want to delete this note?')) return
    await fetch(`/api/notes/${id}`, { method: 'DELETE' })
    fetchNotes()
  }

  const filteredNotes = notes.filter(n => 
    n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    n.content.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="max-w-5xl mx-auto px-6 pt-10 pb-32 relative z-10">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-[#F7F6F3] rounded-lg text-[#37352F]">
              <StickyNote size={20} />
            </div>
            <span className="text-[12px] font-bold text-[#ACABA9] uppercase tracking-widest">Workspace</span>
          </div>
          <h1 className="text-4xl font-bold text-[#37352F] tracking-tight">Notes</h1>
          <p className="text-[14px] text-[#787774] mt-2">
            Capturing <span className="font-bold text-[#37352F]">{notes.length}</span> thoughts in {category}.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#ACABA9] group-focus-within:text-[#37352F] transition-colors" size={14} />
            <input 
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 bg-[#F7F6F3] border border-transparent focus:bg-white focus:border-[#EDEDEB] rounded-xl text-[13px] outline-none transition-all w-[180px] focus:w-[240px]"
            />
          </div>

          <div className="flex p-1 bg-[#F7F6F3] rounded-xl border border-[#EDEDEB]">
            {(['personal', 'work'] as Category[]).map((c) => (
              <button key={c} onClick={() => setCategory(c)}
                className={`px-4 py-1.5 rounded-lg text-[12px] font-bold transition-all
                  ${category === c ? 'bg-white shadow-sm text-[#37352F]' : 'text-[#787774] hover:text-[#37352F]'}`}>
                {c.toUpperCase()}
              </button>
            ))}
          </div>

          <button onClick={() => { setEditingNote(null); setShowModal(true) }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#37352F] text-white text-[13px] font-bold hover:bg-[#47453F] transition-all shadow-lg shadow-[#37352f20]">
            <Plus size={16} />
            <span>New Note</span>
          </button>
        </div>
      </header>

      {/* Grid */}
      {filteredNotes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 bg-[#F7F6F3]/30 border-2 border-dashed border-[#EDEDEB] rounded-3xl">
          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-[#ACABA9] shadow-sm mb-4">
            <FileText size={24} />
          </div>
          <p className="text-[14px] font-medium text-[#ACABA9]">No notes found in this category</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {filteredNotes.map((note, i) => (
              <motion.div
                key={note._id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => setViewingNote(note)}
                className="group relative bg-white border border-[#EDEDEB] p-5 rounded-2xl cursor-pointer hover:border-[#D3D2CE] hover:shadow-xl hover:shadow-[#00000004] transition-all"
              >
                <h3 className="text-[16px] font-bold text-[#37352F] mb-2 group-hover:text-blue-600 transition-colors line-clamp-1">
                  {note.title}
                </h3>
                <p className="text-[13px] text-[#787774] leading-relaxed line-clamp-4 mb-4">
                  {note.content}
                </p>
                <div className="flex items-center gap-2 text-[10px] font-bold text-[#ACABA9] uppercase tracking-wider">
                  <Clock size={10} />
                  {new Date(note.updatedAt).toLocaleDateString()}
                </div>

                <button
                  onClick={(e) => { e.stopPropagation(); deleteNote(note._id) }}
                  className="absolute top-4 right-4 p-2 text-[#ACABA9] hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 size={14} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Edit / Create Modal */}
      <AnimatePresence>
        {showModal && (
          <NoteModal
            note={editingNote}
            category={category}
            onClose={() => { setShowModal(false); setEditingNote(null) }}
            onSaved={fetchNotes}
          />
        )}
      </AnimatePresence>

      {/* View Modal */}
      <AnimatePresence>
        {viewingNote && (
          <NoteViewModal
            note={viewingNote}
            onClose={() => setViewingNote(null)}
            onEdit={(n:any) => { setViewingNote(null); setEditingNote(n); setShowModal(true) }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

function NoteModal({ note, category, onClose, onSaved }: any) {
  const [title, setTitle] = useState(note?.title || '')
  const [content, setContent] = useState(note?.content || '')
  const [saving, setSaving] = useState(false)

  const save = async () => {
    if (!title.trim()) return
    setSaving(true)
    const url = note ? `/api/notes/${note._id}` : '/api/notes'
    const method = note ? 'PATCH' : 'POST'
    
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, content, category, updatedAt: new Date() }),
    })
    setSaving(false)
    onSaved()
    onClose()
  }

  return (
    <ModalShell onClose={onClose} maxWidth="640px">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-[#37352F]">{note ? 'Edit Note' : 'New Note'}</h2>
        <button onClick={onClose} className="p-2 hover:bg-[#F7F6F3] rounded-lg text-[#ACABA9]"><X size={20} /></button>
      </div>
      
      <input 
        className="w-full text-2xl font-bold text-[#37352F] placeholder:text-[#EDEDEB] outline-none mb-4 border-none bg-transparent"
        placeholder="Untitled" 
        value={title} 
        onChange={(e) => setTitle(e.target.value)} 
        autoFocus
      />
      
      <textarea 
        className="w-full text-[15px] text-[#37352F] placeholder:text-[#ACABA9] leading-relaxed outline-none resize-none bg-transparent min-h-[300px]"
        placeholder="Start writing..." 
        value={content} 
        onChange={(e) => setContent(e.target.value)}
      />

      <div className="flex gap-3 mt-6 pt-6 border-t border-[#F1F1EF]">
        <button onClick={onClose} className="flex-1 py-3 rounded-xl text-[14px] font-bold text-[#787774] hover:bg-[#F7F6F3] transition-all">Cancel</button>
        <button onClick={save} disabled={saving || !title.trim()}
          className="flex-1 py-3 rounded-xl bg-[#37352F] text-white text-[14px] font-bold hover:bg-[#47453F] transition-all disabled:opacity-20 flex items-center justify-center gap-2">
          {saving ? 'Saving...' : note ? 'Update Note' : 'Save Note'}
        </button>
      </div>
    </ModalShell>
  )
}

function NoteViewModal({ note, onClose, onEdit }: any) {
  const [copied, setCopied] = useState(false)
  
  const copy = () => {
    navigator.clipboard?.writeText(note.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <ModalShell onClose={onClose} maxWidth="720px">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button onClick={onClose} className="p-2 hover:bg-[#F7F6F3] rounded-lg text-[#ACABA9]"><X size={20} /></button>
          <div className="h-4 w-[1px] bg-[#EDEDEB]" />
          <span className="text-[11px] font-bold text-[#ACABA9] uppercase tracking-widest">{note.category}</span>
        </div>
        <div className="flex gap-2">
          <button onClick={copy} className="flex items-center gap-2 px-3 py-1.5 text-[#787774] hover:bg-[#F7F6F3] rounded-lg text-[13px] font-medium transition-all">
            {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button onClick={() => onEdit(note)} className="flex items-center gap-2 px-3 py-1.5 bg-[#37352F] text-white rounded-lg text-[13px] font-medium hover:bg-[#47453F] transition-all">
            <Edit3 size={14} />
            Edit
          </button>
        </div>
      </div>

      <div className="max-h-[70vh] overflow-y-auto pr-4 custom-scrollbar">
        <h1 className="text-4xl font-bold text-[#37352F] mb-6 tracking-tight leading-tight">{note.title}</h1>
        <div className="text-[16px] text-[#37352F] leading-[1.8] whitespace-pre-wrap pb-10">
          {note.content}
        </div>
      </div>
      
      <div className="mt-6 pt-4 border-t border-[#F1F1EF] flex items-center gap-2 text-[11px] text-[#ACABA9] font-medium">
        <Clock size={12} />
        Last edited {new Date(note.updatedAt).toLocaleString()}
      </div>
    </ModalShell>
  )
}

function ModalShell({ children, onClose, maxWidth }: any) {
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose} className="absolute inset-0 bg-[#37352f40] backdrop-blur-[4px]" 
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }} 
        animate={{ opacity: 1, scale: 1, y: 0 }} 
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative bg-white border border-[#EDEDEB] rounded-[24px] p-8 w-full shadow-[0_30px_90px_-20px_rgba(0,0,0,0.3)]"
        style={{ maxWidth }}
      >
        {children}
      </motion.div>
    </div>
  )
}