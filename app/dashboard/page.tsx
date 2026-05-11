'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import BookmarksTab from '@/components/BookmarksTab'
import NotesTab from '@/components/NotesTab'
import TasksTab from '@/components/TasksTab'
import { Bookmark, FileText, CheckSquare } from 'lucide-react'

type Tab = 'bookmarks' | 'notes' | 'tasks'

const TABS: { id: Tab; icon: React.ReactNode; label: string }[] = [
  { id: 'bookmarks', icon: <Bookmark size={16} />, label: 'Bookmarks' },
  { id: 'notes',     icon: <FileText size={16} />, label: 'Notes' },
  { id: 'tasks',     icon: <CheckSquare size={16} />, label: 'Tasks' },
]

export default function Dashboard() {
  const [tab, setTab] = useState<Tab>('bookmarks')
  // panelOpen helps us dim or shift the layout if necessary
  const [panelOpen, setPanelOpen] = useState(false)

  return (
    <div className="min-h-screen bg-white text-[#37352F] font-sans selection:bg-[#cce4ff] overflow-x-hidden">
      {/* Background Layer */}
      <div className="fixed inset-0 pointer-events-none bg-[#F7F6F3]/40 z-0" />

      {/* Main Content Area */}
      <main className="relative z-10 w-full max-w-5xl mx-auto px-6 pt-10 pb-32">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
          >
            {tab === 'bookmarks' && (
              <BookmarksTab onPanelChange={setPanelOpen} />
            )}
            {tab === 'notes' && <NotesTab />}
            {tab === 'tasks' && <TasksTab />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* 
          Floating Pill Tab Bar 
          z-[300] ensures it is above the side panel (z-200) 
      */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[300] px-4 w-full max-w-fit">
        <div
          className="flex items-center gap-1 rounded-2xl p-1.5 border border-[#EDEDEB] bg-white/80 shadow-[0_12px_40px_rgba(0,0,0,0.12)] backdrop-blur-xl"
        >
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setTab(t.id)
                // Optionally close panel when switching tabs
                setPanelOpen(false) 
              }}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-200 
                cursor-pointer border-none outline-none relative
                ${tab === t.id
                  ? 'bg-[#F1F1EF] text-[#37352F]'
                  : 'bg-transparent text-[#787774] hover:bg-[#F7F6F3] hover:text-[#37352F]'
                }`}
            >
              <span className={tab === t.id ? 'opacity-100' : 'opacity-60'}>
                {t.icon}
              </span>
              <span className="tracking-tight">{t.label}</span>
              
              {tab === t.id && (
                <motion.div 
                  layoutId="activeTabPill"
                  className="absolute inset-0 bg-[#37352F]/5 rounded-xl -z-10"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* 
          Mobile Safe Area Padding 
          Ensures content isn't cut off by iOS home bar or the dock 
      */}
      <style jsx global>{`
        body {
          background-color: white;
        }
        /* Custom scrollbar for a cleaner Notion look */
        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: #EDEDEB;
          border-radius: 10px;
          border: 2px solid white;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #D3D2CE;
        }
      `}</style>
    </div>
  )
}