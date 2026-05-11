"use client";

import { useState, useEffect, ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Link,
  Type,
  AlignLeft,
  Tags,
  Layers,
  Plus,
  Loader2,
  Folder,
} from "lucide-react";
import AddCollectionModal from "./AddCollectionModal";
import * as Icons from "lucide-react";

type Category = "work" | "personal";

interface Collection {
  _id: string;
  name: string;
  emoji: keyof typeof Icons;
  color: string;
  category: Category;
  bookmarkCount: number;
}

interface Props {
  defaultCollectionId: string | null;
  defaultCategory: Category;
  collections: Collection[];
  onClose: () => void;
  onSaved: () => void;
}

export default function AddBookmarkModal({
  defaultCollectionId,
  defaultCategory,
  collections,
  onClose,
  onSaved,
}: Props) {
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  // const [description, setDescription] = useState('')
  const [tags, setTags] = useState("");
  const [category, setCategory] = useState<Category>(defaultCategory);
  const [collectionId, setCollectionId] = useState<any | null>(
    defaultCollectionId,
  );
  const [saving, setSaving] = useState(false);
  const [showNewCol, setShowNewCol] = useState(false);
  const [allCollections, setAllCollections] = useState(collections);

  useEffect(() => {
    setAllCollections(collections);
  }, [collections]);

  const filteredCols = allCollections.filter((c) => c.category === category);

  const save = async () => {
    if (!url.trim()) return;
    setSaving(true);
    let favicon = "";
    try {
      const domain = new URL(url.trim()).hostname;
      favicon = `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
    } catch {}

    await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url: url.trim(),
        title: title.trim() || url.trim(),
        // description: description.trim(),
        tags: tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        category,
        collectionId: collectionId || null,
        favicon,
      }),
    });
    setSaving(false);
    onSaved();
    onClose();
  };

  return (
    <div className='fixed inset-0 z-[500] flex items-center justify-center p-4'>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className='absolute inset-0 bg-[#37352f1a] backdrop-blur-[2px]'
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className='relative bg-white border border-[#EDEDEB] rounded-2xl w-full max-w-[480px] shadow-[0_20px_70px_-10px_rgba(0,0,0,0.1)] overflow-hidden'
      >
        {/* Header */}
        <div className='flex items-center justify-between px-6 py-4 border-b border-[#F1F1EF]'>
          <div className='flex items-center gap-2'>
            <div className='w-8 h-8 bg-[#F7F6F3] rounded-lg flex items-center justify-center text-[#37352F]'>
              <Link size={16} />
            </div>
            <h2 className='text-[15px] font-bold text-[#37352F]'>
              Add Bookmark
            </h2>
          </div>
          <button
            onClick={onClose}
            className='p-2 text-[#ACABA9] hover:text-[#37352F] hover:bg-[#F7F6F3] rounded-lg transition-all'
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className='p-6 max-h-[75vh] overflow-y-auto space-y-5 custom-scrollbar'>
          <Field label='URL' icon={<Link size={12} />}>
            <input
              className='notion-input'
              placeholder='Paste link here...'
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              autoFocus
            />
          </Field>

          <Field label='Title' icon={<Type size={12} />}>
            <input
              className='notion-input'
              placeholder='Page title (optional)'
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Field>
          {/* 
          <Field label="Description" icon={<AlignLeft size={12} />}>
            <textarea className="notion-input min-h-[80px] py-2 resize-none" placeholder="Add a note..." value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field> */}

          <div className='grid grid-cols-2 gap-4'>
            <Field label='Category' icon={<Layers size={12} />}>
              <div className='flex p-1 bg-[#F7F6F3] rounded-xl'>
                {(["personal", "work"] as Category[]).map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      setCategory(c);
                      setCollectionId(null);
                    }}
                    className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold transition-all
                      ${category === c ? "bg-white shadow-sm text-[#37352F]" : "text-[#787774] hover:text-[#37352F]"}`}
                  >
                    {c.charAt(0).toUpperCase() + c.slice(1)}
                  </button>
                ))}
              </div>
            </Field>

            <Field label='Tags' icon={<Tags size={12} />}>
              <input
                className='notion-input'
                placeholder='design, dev...'
                value={tags}
                onChange={(e) => setTags(e.target.value)}
              />
            </Field>
          </div>

          <Field label='Collection' icon={<Plus size={12} />}>
            <div className='flex items-center justify-between mb-2'>
              <span className='text-[11px] text-[#ACABA9]'>Select a group</span>
              <button
                onClick={() => setShowNewCol(true)}
                className='text-[11px] font-bold text-[#37352F] hover:bg-[#F7F6F3] px-2 py-1 rounded transition-all'
              >
                + New
              </button>
            </div>
            <div className='flex gap-2 overflow-x-auto pb-2 no-scrollbar'>
              <ColChip
                label='None'
                active={!collectionId}
                onClick={() => setCollectionId(null)}
                emoji={<Folder size={12} />}
              />
              {filteredCols.map((col) => (
                <ColChip
                  key={col._id}
                  label={col.name}
                  emoji={(() => {
                    const Icon = Icons[col.emoji] as React.ComponentType<{
                      size?: number;
                      className?: string;
                    }>;

                    return <Icon size={18} />;
                  })()}
                  active={collectionId === col._id}
                  onClick={() => setCollectionId(col._id)}
                />
              ))}
            </div>
          </Field>
        </div>

        {/* Footer */}
        <div className='flex gap-3 px-6 py-4 bg-[#F7F6F3]/50 border-t border-[#F1F1EF]'>
          <button
            onClick={onClose}
            className='flex-1 py-2.5 rounded-xl text-[13px] font-bold text-[#787774] hover:bg-[#EDEDEB] transition-all'
          >
            Cancel
          </button>
          <button
            onClick={save}
            disabled={saving || !url.trim()}
            className='flex-1 py-2.5 rounded-xl bg-[#37352F] text-white text-[13px] font-bold hover:bg-[#47453F] transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2'
          >
            {saving ? (
              <Loader2 size={16} className='animate-spin' />
            ) : (
              "Save Bookmark"
            )}
          </button>
        </div>
      </motion.div>

      {showNewCol && (
        <AddCollectionModal
          defaultCategory={category}
          onClose={() => setShowNewCol(false)}
          onSaved={async () => {
            const res = await fetch("/api/collections");
            setAllCollections(await res.json());
            setShowNewCol(false);
          }}
        />
      )}

      <style jsx>{`
        .notion-input {
          width: 100%;
          background: #f7f6f3;
          border: 1px solid transparent;
          border-radius: 10px;
          color: #37352f;
          font-size: 13px;
          padding: 10px 14px;
          outline: none;
          transition: all 0.15s;
        }
        .notion-input:focus {
          background: white;
          border-color: #ededeb;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
        }
        .notion-input::placeholder {
          color: #acaba9;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #ededeb;
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
}

function Field({
  label,
  icon,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className='flex flex-col gap-2'>
      <label className='flex items-center gap-2 text-[11px] font-bold text-[#ACABA9] uppercase tracking-wider ml-1'>
        {icon}
        {label}
      </label>
      {children}
    </div>
  );
}

function ColChip({
  label,
  emoji,
  active,
  onClick,
}: {
  label: string;
  emoji: any;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl border text-[12px] font-medium transition-all
        ${
          active
            ? "bg-[#37352F] border-[#37352F] text-white shadow-md"
            : "bg-white border-[#EDEDEB] text-[#787774] hover:bg-[#F7F6F3] hover:border-[#D3D2CE]"
        }`}
    >
      <span>{emoji}</span>
      {label}
    </button>
  );
}
