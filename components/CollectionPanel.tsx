"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Plus,
  Trash2,
  ExternalLink,
  Hash,
  Loader2,
  Inbox,
  Check,
  Copy,
} from "lucide-react";
import * as Icons from "lucide-react";

interface Bookmark {
  _id: string;
  title: string;
  url: string;
  description?: string;
  tags?: string[];
  favicon?: string;
  collectionId: string | null;
}

interface Collection {
  _id: string;
  name: string;
  emoji: keyof typeof Icons;
  color: string;
  category: string;
}

interface Props {
  collection: Collection;
  category: string;
  onClose: () => void;
  onAddBookmark: (colId: string | null) => void;
  onRefresh: () => void;
}

export default function CollectionPanel({
  collection,
  category,
  onClose,
  onAddBookmark,
  onRefresh,
}: Props) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBookmarks = useCallback(async () => {
    setLoading(true);
    try {
      const colParam =
        collection._id === "all" ? "" : `&collectionId=${collection._id}`;
      const res = await fetch(`/api/bookmarks?category=${category}${colParam}`);
      const data = await res.json();
      setBookmarks(data);
    } catch (error) {
      console.error("Failed to fetch bookmarks", error);
    } finally {
      setLoading(false);
    }
  }, [collection._id, category]);

  useEffect(() => {
    fetchBookmarks();
  }, [fetchBookmarks]);

  const deleteBookmark = async (id: string) => {
    await fetch(`/api/bookmarks/${id}`, { method: "DELETE" });
    fetchBookmarks();
    onRefresh();
  };
  const Icon = Icons[collection.emoji] as React.ComponentType<{
    size?: number;
    className?: string;
  }>;

  return (
    <>
      {/* Backdrop for focus */}
      <div
        className='fixed inset-0 bg-black/5 z-[150] backdrop-blur-[1px]'
        onClick={onClose}
      />

      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className='fixed top-0 right-0 bottom-0 bg-white border-l border-[#EDEDEB] z-[200] flex flex-col shadow-[0_0_40px_rgba(0,0,0,0.08)]'
        style={{ width: "40vw", minWidth: "380px" }}
      >
        {/* Header */}
        <div className='flex items-center justify-between px-6 py-5 border-b border-[#F1F1EF] flex-shrink-0'>
          <div className='flex flex-col'>
            <div className='flex items-center gap-2.5'>
              <span className='text-xl leading-none'>{<Icon size={20} />}</span>
              <h2 className='text-[16px] font-bold text-[#37352F] tracking-tight'>
                {collection.name}
              </h2>
            </div>
            <div className='text-[11px] text-[#ACABA9] font-medium mt-1 uppercase tracking-wider'>
              {loading
                ? "Refreshing..."
                : `${bookmarks.length} item${bookmarks.length !== 1 ? "s" : ""}`}
            </div>
          </div>

          <div className='flex gap-2 items-center'>
            <button
              onClick={() =>
                onAddBookmark(collection._id === "all" ? null : collection._id)
              }
              className='flex items-center gap-1.5 px-3 py-1.5 bg-[#37352F] text-white rounded-md text-[12px] font-medium hover:bg-[#47453F] transition-colors shadow-sm'
            >
              <Plus size={14} />
              Add new
            </button>
            <button
              onClick={onClose}
              className='p-2 text-[#ACABA9] hover:text-[#37352F] hover:bg-[#F7F6F3] rounded-md transition-all'
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Bookmark List */}
        <div className='flex-1 overflow-y-auto px-4 py-4 space-y-1'>
          {loading ? (
            <div className='flex flex-col items-center justify-center h-40 gap-3 text-[#ACABA9]'>
              <Loader2 size={24} className='animate-spin' />
              <span className='text-xs font-medium'>Syncing bookmarks...</span>
            </div>
          ) : bookmarks.length === 0 ? (
            <div className='flex flex-col items-center justify-center h-64 text-[#D3D2CE] gap-2'>
              <Inbox size={40} strokeWidth={1} />
              <div className='text-[13px] font-medium'>No bookmarks found</div>
              <button
                onClick={() => onAddBookmark(null)}
                className='text-[12px] text-[#37352F] hover:underline'
              >
                Click here to start your collection
              </button>
            </div>
          ) : (
            bookmarks.map((bm) => (
              <BookmarkRow key={bm._id} bm={bm} onDelete={deleteBookmark} />
            ))
          )}
        </div>
      </motion.div>
    </>
  );
}

function BookmarkRow({
  bm,
  onDelete,
}: {
  bm: Bookmark;
  onDelete: (id: string) => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(bm.url);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch (err) {
      console.error("Copy failed", err);
    }
  };

  return (
    <div className="group relative flex items-start gap-4 rounded-2xl border border-[#ECEBE7] bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* favicon */}
      <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-[#F6F5F2] ring-1 ring-[#ECEBE7] overflow-hidden">
        {bm.favicon ? (
          <img
            src={bm.favicon}
            alt=""
            className="h-5 w-5 object-contain"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <Hash size={16} className="text-[#A1A09A]" />
        )}
      </div>

      {/* content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <a
            href={bm.url}
            target="_blank"
            rel="noopener noreferrer"
            className="truncate text-[15px] font-semibold tracking-[-0.01em] text-[#1F1F1C] transition-colors hover:text-blue-600"
          >
            {bm.title || bm.url}
          </a>

          <ExternalLink
            size={13}
            className="text-[#B0AEA8] opacity-0 transition-opacity group-hover:opacity-100"
          />
        </div>

        <p className="mt-1 truncate text-[13px] leading-relaxed text-[#6F6E69]">
          {bm.description || bm.url}
        </p>

        {bm.tags && bm.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {bm.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[#F3F2EF] px-2.5 py-1 text-[11px] font-medium text-[#5F5E5A]"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* actions */}
      <div className="flex translate-x-2 flex-col gap-2 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100">
        <button
          onClick={handleCopy}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-transparent bg-[#F7F7F5] text-[#8B8A86] transition-all hover:border-[#E7E5E1] hover:bg-white hover:text-black"
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
        </button>

        <button
          onClick={() => onDelete(bm._id)}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-transparent bg-[#FDF4F4] text-[#D16B6B] transition-all hover:border-[#F3D7D7] hover:bg-[#FCEAEA]"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}
