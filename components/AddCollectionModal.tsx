"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import {
  X,
  FolderPlus,
  Palette,
  Smile,
  Layers,
  Loader2,
  Folder,
  Star,
  Bookmark,
  Hammer,
  Book,
  Globe,
  Pen,
  Vault,
  PaintBucket,
  Rocket,
  Target,
} from "lucide-react";

type Category = "work" | "personal";

const EMOJIS: LucideIcon[] = [
  Folder,
  Bookmark,
  Star,
  Hammer,
  Book,
  Globe,
  Pen,
  Vault,
  PaintBucket,
  Rocket,
  Target,
];

const COLORS = [
  "#37352F",
  "#60a5fa",
  "#34d399",
  "#f59e0b",
  "#f87171",
  "#a78bfa",
  "#fb923c",
  "#e879f9",
  "#22d3ee",
  "#4ade80",
];

interface Props {
  defaultCategory: Category;
  onClose: () => void;
  onSaved: () => void;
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
    <div className='space-y-2'>
      <label className='flex items-center gap-1.5 text-[10px] font-bold text-[#ACABA9] uppercase tracking-[0.1em] ml-1'>
        {icon}
        {label}
      </label>
      {children}
    </div>
  );
}

export default function AddCollectionModal({
  defaultCategory,
  onClose,
  onSaved,
}: Props) {
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState<LucideIcon>(Folder);
  const [color, setColor] = useState("#37352F");
  const [category, setCategory] =
    useState<Category>(defaultCategory);
  const [saving, setSaving] = useState(false);

  const Emoji = emoji;

  const save = async () => {
    if (!name.trim()) return;

    setSaving(true);

    await fetch("/api/collections", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: name.trim(),
        emoji: emoji.displayName || emoji.name,
        color,
        category,
      }),
    });

    setSaving(false);
    onSaved();
    onClose();
  };

  return (
    <div className='fixed inset-0 z-[1000] flex items-center justify-center p-4'>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className='absolute inset-0 bg-[#37352f25] backdrop-blur-[2px]'
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className='relative bg-white border border-[#EDEDEB] rounded-[24px] w-full max-w-[420px] shadow-[0_24px_80px_rgba(0,0,0,0.15)] flex flex-col'
      >
        {/* Header */}
        <div className='flex items-center justify-between px-6 py-4 border-b border-[#F1F1EF]'>
          <div className='flex items-center gap-2'>
            <FolderPlus
              size={18}
              className='text-[#37352F]'
            />

            <span className='text-[15px] font-bold text-[#37352F]'>
              New Collection
            </span>
          </div>

          <button
            onClick={onClose}
            className='p-2 text-[#ACABA9] hover:text-[#37352F] hover:bg-[#F7F6F3] rounded-lg transition-all'
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className='p-6 space-y-6'>
          {/* Preview */}
          <div
            className='group flex items-center gap-4 p-4 rounded-xl border border-[#EDEDEB] bg-[#F7F6F3]/30 transition-all'
            style={{
              borderLeftColor: color,
              borderLeftWidth: "4px",
            }}
          >
            <div className='w-10 h-10 flex items-center justify-center bg-white border border-[#EDEDEB] rounded-lg shadow-sm'>
              <Emoji
                size={20}
                color={color}
              />
            </div>

            <div>
              <div className='text-[14px] font-bold text-[#37352F]'>
                {name || "Collection name"}
              </div>

              <div className='text-[11px] text-[#787774] font-medium uppercase tracking-wider'>
                Empty Group
              </div>
            </div>
          </div>

          <div className='space-y-5'>
            {/* Name */}
            <Field
              label='Name'
              icon={<Layers size={11} />}
            >
              <input
                className='notion-modal-input'
                placeholder='Work, Design Inspiration, etc.'
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
            </Field>

            {/* Icons */}
            <Field
              label='Icon'
              icon={<Smile size={11} />}
            >
              <div className='grid grid-cols-6 gap-2'>
                {EMOJIS.map((Icon, index) => (
                  <button
                    key={index}
                    type='button'
                    onClick={() => setEmoji(Icon)}
                    className={`h-9 rounded-lg border flex items-center justify-center transition-all
                    ${
                      emoji === Icon
                        ? "bg-white border-[#37352F] shadow-sm"
                        : "bg-[#F7F6F3] border-transparent hover:border-[#D3D2CE]"
                    }`}
                  >
                    <Icon size={18} />
                  </button>
                ))}
              </div>
            </Field>

            {/* Color + Category */}
            <div className='grid grid-cols-2 gap-6'>
              {/* Colors */}
              <Field
                label='Color'
                icon={<Palette size={11} />}
              >
                <div className='flex flex-wrap gap-2 pt-1'>
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      type='button'
                      onClick={() => setColor(c)}
                      className={`w-5 h-5 rounded-full border-2 transition-all ${
                        color === c
                          ? "border-[#37352F] scale-110"
                          : "border-transparent hover:scale-110"
                      }`}
                      style={{ background: c }}
                    />
                  ))}
                </div>
              </Field>

              {/* Category */}
              <Field
                label='Category'
                icon={<Layers size={11} />}
              >
                <div className='flex p-1 bg-[#F7F6F3] rounded-lg border border-[#EDEDEB]'>
                  {(["personal", "work"] as Category[]).map(
                    (c) => (
                      <button
                        key={c}
                        type='button'
                        onClick={() => setCategory(c)}
                        className={`flex-1 py-1 rounded-md text-[10px] font-bold transition-all
                        ${
                          category === c
                            ? "bg-white shadow-sm text-[#37352F]"
                            : "text-[#787774]"
                        }`}
                      >
                        {c.toUpperCase()}
                      </button>
                    )
                  )}
                </div>
              </Field>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className='flex gap-3 px-6 py-5 bg-[#F7F6F3]/50 border-t border-[#F1F1EF]'>
          <button
            onClick={onClose}
            className='flex-1 py-2.5 rounded-xl text-[13px] font-bold text-[#787774] hover:bg-[#EDEDEB] transition-all'
          >
            Cancel
          </button>

          <button
            onClick={save}
            disabled={saving || !name.trim()}
            className='flex-1 py-2.5 rounded-xl bg-[#37352F] text-white text-[13px] font-bold hover:bg-[#47453F] transition-all disabled:opacity-20 flex items-center justify-center gap-2'
          >
            {saving ? (
              <Loader2
                size={16}
                className='animate-spin'
              />
            ) : (
              "Create Group"
            )}
          </button>
        </div>

        <style jsx>{`
          .notion-modal-input {
            width: 100%;
            background: #f7f6f3;
            border: 1px solid transparent;
            border-radius: 10px;
            color: #37352f;
            font-size: 13.5px;
            padding: 10px 14px;
            outline: none;
            transition: all 0.15s;
          }

          .notion-modal-input:focus {
            background: white;
            border-color: #ededeb;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
          }
        `}</style>
      </motion.div>
    </div>
  );
}