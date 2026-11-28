import { useState } from 'react';
import {
  ArrowRight,
  Copy,
  Edit3,
  FolderOpen,
  HardDrive,
  MoreVertical,
  Plus,
  Shirt,
  Trash2,
} from 'lucide-react';
import type { StoredProject } from '@/types/design';
import { formatRelativeTime } from '@/utils/id';
import { TShirtMockupPreview } from '@/components/preview/TShirtMockupPreview';

interface DashboardPageProps {
  projects: StoredProject[];
  loading: boolean;
  onCreateNew: () => void;
  onOpenProject: (projectId: string) => void;
  onRenameProject: (projectId: string, newName: string) => Promise<void>;
  onDuplicateProject: (projectId: string) => Promise<void>;
  onDeleteProject: (projectId: string) => Promise<void>;
}

export function DashboardPage({
  projects,
  loading,
  onCreateNew,
  onOpenProject,
  onRenameProject,
  onDuplicateProject,
  onDeleteProject,
}: DashboardPageProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const startRename = (project: StoredProject) => {
    setRenamingId(project.id);
    setRenameValue(project.name);
    setOpenMenuId(null);
  };

  const commitRename = async (projectId: string) => {
    if (renameValue.trim()) {
      await onRenameProject(projectId, renameValue.trim());
    }
    setRenamingId(null);
  };

  return (
    <div
      className="min-h-[calc(100vh-4rem)] flex flex-col justify-between bg-surface"
      onClick={() => setOpenMenuId(null)}
    >
      <div>
        {/* Hero Section */}
        <section className="w-full max-w-7xl mx-auto px-6 lg:px-12 pt-10 pb-14 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column */}
            <div className="lg:col-span-6 flex flex-col items-start gap-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant shadow-sm">
                <span className="w-2 h-2 rounded-full bg-primary" />
                <span className="text-xs font-medium text-on-surface-variant">
                  Saved on this device · No account needed
                </span>
              </div>

              <h1 className="font-display font-bold text-4xl sm:text-5xl leading-[1.12] tracking-[-0.02em] text-on-surface">
                Your ideas.
                <br />
                Your T-shirt.
              </h1>

              <p className="text-base text-on-surface-variant max-w-md leading-relaxed">
                Turn your photos, graphics and ideas into something you can wear.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={onCreateNew}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-primary-container text-on-primary-fixed text-sm font-medium hover:bg-primary-fixed transition-colors shadow-sm"
                >
                  <span>Start Designing</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#my-designs-section"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg bg-surface-container-lowest border border-outline-variant text-on-surface text-sm font-medium hover:bg-surface-container-low transition-colors shadow-sm"
                >
                  <FolderOpen className="w-4 h-4 text-on-surface-variant" />
                  <span>Browse Saved</span>
                </a>
              </div>
            </div>

            {/* Right Column: Editorial T-Shirt Mockup Card */}
            <div className="lg:col-span-6">
              <div className="relative bg-surface-container-lowest border border-outline-variant rounded-xl p-6 lg:p-7 shadow-ambient">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="uppercase tracking-wider font-semibold text-on-surface-variant">
                      Studio Preview
                    </span>
                    <span className="text-on-surface-variant">/</span>
                    <span className="font-medium text-on-surface">Heavyweight Boxy Tee</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-surface-container-low text-[11px] font-semibold text-on-surface-variant">
                    280 GSM
                  </span>
                </div>

                <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden bg-surface-container-low flex items-center justify-center p-4">
                  <TShirtMockupPreview
                    color="white"
                    className="w-full h-full"
                    showPrintBoxGuide
                  />
                  {/* Editorial Graphic Overlay Demo */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-4">
                    <div className="w-20 h-20 rounded-full bg-primary-container border-2 border-on-surface flex items-center justify-center shadow-sm">
                      <span className="font-display font-extrabold text-xs tracking-tight text-on-surface">
                        TIRIADDA
                      </span>
                    </div>
                    <span className="mt-2 font-display font-bold text-[10px] tracking-[0.2em] text-on-surface uppercase">
                      WEAR YOUR IDEAS
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between px-4 py-2.5 rounded-lg bg-surface-container-lowest border border-outline-variant shadow-sm">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-3.5 h-3.5 rounded-full bg-surface-container-high border border-outline-variant shrink-0" />
                      <span className="text-xs font-medium text-on-surface truncate">
                        Bone White · Front Print Area
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-primary shrink-0">
                      Ready to edit
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Recent Designs Section */}
        <section
          id="my-designs-section"
          className="w-full max-w-7xl mx-auto px-6 lg:px-12 pb-20"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2.5">
                <h2 className="font-display font-bold text-3xl text-on-surface tracking-tight">
                  My Designs
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant text-xs font-medium tabular-nums">
                  {projects.length}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-on-surface-variant text-xs">
                <HardDrive className="w-3.5 h-3.5" />
                <span>Stored locally in your browser via IndexedDB</span>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4 animate-pulse"
                >
                  <div className="w-full aspect-square rounded-lg bg-surface-container-low mb-4" />
                  <div className="h-4 w-2/3 bg-surface-container-low rounded mb-2" />
                  <div className="h-3 w-1/2 bg-surface-container-low rounded" />
                </div>
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center bg-surface-container-lowest border border-outline-variant rounded-xl px-6 py-16 shadow-sm">
              <div className="w-14 h-14 rounded-full bg-surface-container-low flex items-center justify-center mb-4">
                <Shirt className="w-7 h-7 text-on-surface-variant" />
              </div>
              <h3 className="font-display font-semibold text-xl text-on-surface mb-2">
                No designs yet — create your first custom tee
              </h3>
              <p className="text-sm text-on-surface-variant max-w-md mb-6">
                Your projects are saved automatically in this browser. Jump into the studio to
                upload artwork, add typography, and preview your garment.
              </p>
              <button
                type="button"
                onClick={onCreateNew}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-primary-container text-on-primary-fixed text-sm font-medium hover:bg-primary-fixed transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Start Designing</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {projects.map((project) => (
                <article
                  key={project.id}
                  className="group relative flex flex-col bg-surface-container-lowest border border-outline-variant rounded-xl p-4 shadow-sm hover:shadow-ambient transition-shadow"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProject(project.id)}
                    className="block w-full aspect-square rounded-lg overflow-hidden bg-surface-container-low mb-4 p-2 text-left"
                  >
                    <TShirtMockupPreview
                      color={project.tshirtColor}
                      artworkDataUrl={project.thumbnailDataUrl || null}
                      className="w-full h-full group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </button>

                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      {renamingId === project.id ? (
                        <input
                          type="text"
                          autoFocus
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          onBlur={() => commitRename(project.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitRename(project.id);
                            if (e.key === 'Escape') setRenamingId(null);
                          }}
                          className="w-full px-2 py-0.5 text-sm font-display font-semibold bg-surface-container-low border border-on-surface rounded focus:outline-none"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => onOpenProject(project.id)}
                          className="font-display font-semibold text-base text-on-surface truncate block w-full text-left hover:underline"
                        >
                          {project.name}
                        </button>
                      )}
                      <p className="text-xs text-on-surface-variant mt-0.5">
                        {formatRelativeTime(project.updatedAt)}
                      </p>
                    </div>

                    <div className="relative shrink-0">
                      <button
                        type="button"
                        aria-label="Design options"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId(openMenuId === project.id ? null : project.id);
                        }}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {openMenuId === project.id && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute right-0 bottom-10 w-40 bg-surface-container-lowest border border-outline-variant rounded-lg shadow-ambient py-1.5 z-20"
                        >
                          <button
                            type="button"
                            onClick={() => startRename(project)}
                            className="w-full px-3.5 py-2 text-left text-xs font-medium text-on-surface hover:bg-surface-container-low flex items-center gap-2"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-on-surface-variant" />
                            <span>Rename</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onDuplicateProject(project.id);
                            }}
                            className="w-full px-3.5 py-2 text-left text-xs font-medium text-on-surface hover:bg-surface-container-low flex items-center gap-2"
                          >
                            <Copy className="w-3.5 h-3.5 text-on-surface-variant" />
                            <span>Duplicate</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onDeleteProject(project.id);
                            }}
                            className="w-full px-3.5 py-2 text-left text-xs font-medium text-error hover:bg-error-container/40 flex items-center gap-2"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Footer */}
      <footer className="w-full bg-surface-container-low border-t border-outline-variant py-6">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-on-surface-variant text-xs">
          <span>© {new Date().getFullYear()} TiriAdda Studio. Wear Your Ideas.</span>
          <span className="text-[11px]">Local-first V1 · Projects stored on this device</span>
        </div>
      </footer>
    </div>
  );
}
