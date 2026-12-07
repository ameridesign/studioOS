import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, Bookmark, Trash2, Mail, Share2, Copy, PanelRightClose, PanelRightOpen } from "lucide-react";
import { docCategories, type FileItem } from "../data/mockData";
import { toast, usePersisted } from "./kit";

const archive = docCategories.find((c) => c.id === "sprint-archives") ?? docCategories[0];

interface RightRailProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onClose: () => void;
}

export default function RightRail({ collapsed, onToggleCollapse, mobileOpen, onClose }: RightRailProps) {
  const navigate = useNavigate();
  const [files, setFiles] = useState<FileItem[]>(archive.recentFiles);
  const [selectedId, setSelectedId] = useState<string>(archive.recentFiles[0]?.id ?? "");
  const [saved, setSaved] = usePersisted<string[]>("rail:bookmarks", []);
  const sel = files.find((f) => f.id === selectedId) ?? null;
  const linkFor = (f: FileItem) => `${location.origin}${location.pathname}#/files/${f.id}`;

  const copyLink = (f: FileItem) => {
    navigator.clipboard?.writeText(linkFor(f)).catch(() => {});
    toast("Link copied");
  };
  const actions = [
    { icon: Bookmark, label: sel && saved.includes(sel.id) ? "Remove bookmark" : "Bookmark", active: !!sel && saved.includes(sel.id), run: (f: FileItem) => { const on = saved.includes(f.id); setSaved(on ? saved.filter((x) => x !== f.id) : [...saved, f.id]); toast(on ? "Bookmark removed" : "Bookmarked"); } },
    { icon: Share2, label: "Copy share link", run: copyLink },
    { icon: Mail, label: "Email file", run: (f: FileItem) => { location.href = `mailto:?subject=${encodeURIComponent(f.filename)}&body=${encodeURIComponent(linkFor(f))}`; } },
    { icon: Trash2, label: "Delete", run: (f: FileItem) => {
        const prev = files;
        setFiles(files.filter((x) => x.id !== f.id));
        setSelectedId(files.find((x) => x.id !== f.id)?.id ?? "");
        toast(`${f.filename} deleted`, { label: "Undo", onClick: () => { setFiles(prev); setSelectedId(f.id); } });
      } },
  ];

  const railContent = (
    <div className="flex flex-col h-full p-4">
      {/* Toolbar acts on the selected file */}
      <div className="flex items-center gap-1 border border-warm-gray-200 rounded-[13px] px-2 py-1.5 mb-4 shrink-0">
        {actions.map((a) => (
          <button
            key={a.label}
            title={sel ? `${a.label}: ${sel.filename}` : a.label}
            aria-label={a.label}
            aria-pressed={a.icon === Bookmark ? a.active : undefined}
            disabled={!sel}
            onClick={() => sel && a.run(sel)}
            className={`w-9 h-9 flex items-center justify-center rounded-[10px] hover:bg-[#F3F3F3] transition-colors disabled:opacity-40 ${a.active ? "text-[#1A1A1A] bg-[#F3F3F3]" : "text-[#5A5A5A]"}`}
          >
            <a.icon size={15} fill={a.active ? "currentColor" : "none"} />
          </button>
        ))}
        <div className="flex-1" />
        <button
          onClick={onToggleCollapse}
          title="Collapse panel"
          aria-label="Collapse panel"
          className="hidden lg:flex w-9 h-9 items-center justify-center rounded-[10px] text-[#5A5A5A] hover:bg-[#F3F3F3] transition-colors"
        >
          <PanelRightClose size={15} />
        </button>
        <button onClick={onClose} className="lg:hidden w-9 h-9 flex items-center justify-center rounded-[10px] hover:bg-[#F3F3F3] text-[#5A5A5A]" aria-label="Close panel">
          <X size={16} />
        </button>
      </div>

      <div className="mb-3 shrink-0">
        <h2 className="font-bold text-[17px] text-warm-gray-900 leading-tight mb-1">{archive.title}</h2>
        <p className="text-[12px] leading-relaxed text-[#5A5A5A]">
          Past sprint plans, retrospectives and key decisions. Select a file, then use the toolbar above.
        </p>
        <div className="mt-3 border-t border-warm-gray-200" />
      </div>

      <div className="flex-1 overflow-y-auto space-y-[10px] pr-0.5 min-h-0">
        {files.length === 0 && <p className="text-[13px] text-[#5A5A5A] py-6 text-center">No files left in this archive.</p>}
        {files.map((file, i) => {
          const isSel = file.id === selectedId;
          return (
            <motion.div
              key={file.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.04, duration: 0.22 }}
              role="button"
              tabIndex={0}
              aria-pressed={isSel}
              onClick={() => setSelectedId(file.id)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelectedId(file.id); } }}
              className={`border rounded-[15px] p-3 bg-white transition-all duration-150 cursor-pointer ${isSel ? "border-[#1A1A1A]" : "border-warm-gray-200 hover:border-warm-gray-300"}`}
            >
              <p className="font-semibold text-[13px] text-warm-gray-800 truncate mb-2 flex items-center gap-1.5">
                {saved.includes(file.id) && <Bookmark size={12} fill="currentColor" className="shrink-0" aria-label="Bookmarked" />}
                <span className="truncate">{file.filename}</span>
              </p>
              <div className="space-y-0.5 mb-3 text-[12px] text-[#5A5A5A]">
                <p>Shared by <span className="text-[#1A1A1A]">{file.sharedBy}</span> · {file.size}</p>
                <p>{file.createdTime}</p>
              </div>
              <div className="flex items-center justify-between">
                <button
                  onClick={(e) => { e.stopPropagation(); navigate(`/files/${file.id}`); onClose(); }}
                  className="h-8 px-3 rounded-full border border-warm-gray-200 text-[12px] text-[#3A3A3A] hover:bg-warm-gray-100 transition-colors"
                >
                  Details
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); copyLink(file); }}
                  className="w-8 h-8 flex items-center justify-center rounded-[9px] border border-warm-gray-200 text-[#5A5A5A] hover:bg-warm-gray-100 transition-colors"
                  aria-label={`Copy link to ${file.filename}`}
                  title="Copy link"
                >
                  <Copy size={13} />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop rail */}
      <aside
        className="hidden lg:block fixed right-0 top-0 h-screen bg-white border-l border-[#E8E8E6] z-20 overflow-hidden"
        style={{
          width: collapsed ? 0 : 320,
          borderLeftWidth: collapsed ? 0 : 1,
          transition: "width 0.25s cubic-bezier(0.4,0,0.2,1), border-left-width 0.25s",
        }}
      >
        <div style={{ width: 320, height: "100%" }}>
          {railContent}
        </div>
      </aside>

      {/* Floating re-open button when right rail is collapsed */}
      <AnimatePresence>
        {collapsed && (
          <motion.button
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 12 }}
            transition={{ duration: 0.18 }}
            onClick={onToggleCollapse}
            title="Open panel"
            aria-label="Open panel"
            className="hidden lg:flex fixed right-3 top-3 z-20 w-9 h-9 items-center justify-center rounded-[10px] bg-white border border-[#E8E8E6] text-[#5A5A5A] hover:text-[#4A4A4A] hover:border-[#C0C0BE] transition-colors"
          >
            <PanelRightOpen size={15} strokeWidth={1.5} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-40 lg:hidden"
              onClick={onClose}
            />
            <motion.aside
              initial={{ x: 340 }}
              animate={{ x: 0 }}
              exit={{ x: 340 }}
              transition={{ type: "spring", damping: 25, stiffness: 250 }}
              className="fixed right-0 top-0 h-full w-[320px] bg-white z-50 lg:hidden overflow-hidden"
            >
              {railContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
