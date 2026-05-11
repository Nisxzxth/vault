"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  LayoutGrid,
  FolderPlus,
  BookmarkPlus,
  Hash,
  Folder,
} from "lucide-react";
import CollectionPanel from "./CollectionPanel";
import AddBookmarkModal from "./AddBookmarkModal";
import AddCollectionModal from "./AddCollectionModal";
import { ReactNode } from "react";
import * as Icons from "lucide-react";

type Category = "work" | "personal";

interface CollectionCardProps {
  name: string;
  emoji: ReactNode;
  color: string;
  count: number;
  active: boolean;
  onClick: () => void;
}
interface Collection {
  _id: string;
  name: string;
  emoji: keyof typeof Icons;
  color: string;
  category: Category;
  bookmarkCount: number;
}

export default function BookmarksTab({
  onPanelChange,
}: {
  onPanelChange?: (open: boolean) => void;
}) {
  const [category, setCategory] = useState<Category>("personal");
  const [collections, setCollections] = useState<Collection[]>([]);
  const [activeCollection, setActiveCollection] = useState<Collection | null>(
    null,
  );
  const [showAddBm, setShowAddBm] = useState(false);
  const [showAddCol, setShowAddCol] = useState(false);
  const [prefillColId, setPrefillColId] = useState<string | null>(null);

  const fetchCollections = useCallback(async () => {
    const res = await fetch("/api/collections");
    const data: Collection[] = await res.json();
    setCollections(data);
  }, []);

  useEffect(() => {
    fetchCollections();
  }, [fetchCollections]);

  const filtered = collections.filter((c) => c.category === category);

  const openPanel = (col: Collection | any) => {
    setActiveCollection(col);
    onPanelChange?.(true);
  };

  const closePanel = () => {
    setActiveCollection(null);
    onPanelChange?.(false);
  };

  return (
    <div className='relative min-h-screen'>
      <div
        className={`transition-all duration-500 ease-in-out ${activeCollection ? "pr-[450px]" : ""}`}
      >
        <div className='max-w-5xl mx-auto'>
          {/* Header Section */}
          <header className='flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10'>
            <div>
              <div className='flex items-center gap-2 mb-2'>
                <div className='p-2 bg-[#F7F6F3] rounded-lg text-[#37352F]'>
                  <LayoutGrid size={20} />
                </div>
                <span className='text-[12px] font-bold text-[#ACABA9] uppercase tracking-widest'>
                  Vault
                </span>
              </div>
              <h1 className='text-4xl font-bold text-[#37352F] tracking-tight'>
                Bookmarks
              </h1>
              <p className='text-[14px] text-[#787774] mt-2'>
                Manage your digital library across{" "}
                <span className='font-bold text-[#37352F]'>
                  {filtered.length}
                </span>{" "}
                collections.
              </p>
            </div>

            <div className='flex items-center gap-3'>
              {/* Category Switcher */}
              <div className='flex p-1 bg-[#F7F6F3] rounded-xl border border-[#EDEDEB]'>
                {(["personal", "work"] as Category[]).map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      setCategory(c);
                      closePanel();
                    }}
                    className={`px-4 py-1.5 rounded-lg text-[12px] font-bold transition-all duration-200
                      ${category === c ? "bg-white shadow-sm text-[#37352F]" : "text-[#787774] hover:text-[#37352F]"}`}
                  >
                    {c.toUpperCase()}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setShowAddCol(true)}
                className='p-2.5 rounded-xl border border-[#EDEDEB] text-[#787774] hover:bg-[#F7F6F3] hover:text-[#37352F] transition-all'
                title='New Collection'
              >
                <FolderPlus size={18} />
              </button>

              <button
                onClick={() => setShowAddBm(true)}
                className='flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#37352F] text-white text-[13px] font-bold hover:bg-[#47453F] transition-all shadow-lg shadow-[#37352f20]'
              >
                <BookmarkPlus size={16} />
                <span>Add Link</span>
              </button>
            </div>
          </header>

          {/* Grid Layout */}
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'>
            {/* All Bookmarks Card */}
            <CollectionCard
              name='All Library'
              emoji={<Folder size={20} />}
              color='#37352F'
              count={collections
                .filter((c) => c.category === category)
                .reduce((a, c) => a + c.bookmarkCount, 0)}
              active={activeCollection?._id === "all"}
              onClick={() =>
                openPanel({
                  _id: "all",
                  name: "All Library",
                  emoji: <Folder size={20} />,
                  color: "#37352F",
                  category,
                  bookmarkCount: 0,
                })
              }
            />

            {filtered.map((col) => (
              <CollectionCard
                key={col._id}
                name={col.name}
                emoji={(() => {
                  const Icon = Icons[col.emoji] as React.ComponentType<{
                    size?: number;
                    className?: string;
                  }>;

                  return <Icon size={18} />;
                })()}
                color={col.color}
                count={col.bookmarkCount}
                active={activeCollection?._id === col._id}
                onClick={() => openPanel(col)}
              />
            ))}

            {/* Ghost Add Card */}
            <button
              onClick={() => setShowAddCol(true)}
              className='h-[140px] rounded-2xl border-2 border-dashed border-[#EDEDEB] flex flex-col items-center justify-center gap-2 text-[#ACABA9] hover:border-[#D3D2CE] hover:text-[#787774] hover:bg-[#F7F6F3]/50 transition-all group'
            >
              <div className='p-2 rounded-full bg-[#F7F6F3] group-hover:bg-white transition-colors'>
                <Plus size={20} />
              </div>
              <span className='text-[12px] font-bold uppercase tracking-wider'>
                New Group
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Side Panel Wrapper */}
      <AnimatePresence>
        {activeCollection && (
          <CollectionPanel
            collection={activeCollection}
            category={category}
            onClose={closePanel}
            onAddBookmark={(colId) => {
              setPrefillColId(colId);
              setShowAddBm(true);
            }}
            onRefresh={fetchCollections}
          />
        )}
      </AnimatePresence>

      {/* Modals - ensuring they are at the very top */}
      <AnimatePresence>
        {showAddBm && (
          <AddBookmarkModal
            defaultCollectionId={prefillColId}
            defaultCategory={category}
            collections={collections}
            onClose={() => {
              setShowAddBm(false);
              setPrefillColId(null);
            }}
            onSaved={() => {
              fetchCollections();
              if (activeCollection) {
                const col = activeCollection;
                setActiveCollection(null);
                setTimeout(() => setActiveCollection(col), 50);
              }
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAddCol && (
          <AddCollectionModal
            defaultCategory={category}
            onClose={() => setShowAddCol(false)}
            onSaved={fetchCollections}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function CollectionCard({
  name,
  emoji,
  color,
  count,
  active,
  onClick,
}: CollectionCardProps) {
  return (
    <motion.button
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`h-[140px] rounded-2xl border p-5 text-left flex flex-col justify-between transition-all relative overflow-hidden group
        ${
          active
            ? "bg-[#37352F] border-[#37352F] shadow-xl shadow-[#37352f20]"
            : "bg-white border-[#EDEDEB] hover:border-[#D3D2CE] hover:shadow-md"
        }`}
    >
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-sm border
          ${active ? "bg-white/10 border-white/20" : "bg-[#F7F6F3] border-[#EDEDEB]"}`}
      >
        {emoji}
      </div>

      <div className='relative z-10'>
        <h3
          className={`text-[15px] font-bold truncate mb-1 ${active ? "text-white" : "text-[#37352F]"}`}
        >
          {name}
        </h3>
        <div
          className={`flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${active ? "text-white/50" : "text-[#ACABA9]"}`}
        >
          <Hash size={10} />
          {count} items
        </div>
      </div>

      {/* Aesthetic Accent Line */}
      <div
        className='absolute top-0 left-0 w-1 h-full opacity-80'
        style={{ backgroundColor: color }}
      />
    </motion.button>
  );
}
