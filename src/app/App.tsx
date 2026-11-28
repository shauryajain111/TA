import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import type { StoredProject } from '@/types/design';
import {
  createProject,
  deleteProject,
  duplicateProject,
  getProjectById,
  listProjects,
  renameProject,
} from '@/services/indexeddb/db';
import { Header } from '@/components/layout/Header';
import { DashboardPage } from '@/components/dashboard/DashboardPage';
import { DesignStudioPage } from '@/components/editor/DesignStudioPage';

function StudioRoute({
  onProjectSaved,
}: {
  onProjectSaved: (updated: StoredProject) => void;
}) {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<StoredProject | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      if (projectId) {
        const found = await getProjectById(projectId);
        if (!cancelled) {
          if (found) {
            setProject(found);
          } else {
            navigate('/', { replace: true });
          }
          setLoading(false);
        }
        return;
      }

      const existing = await listProjects();
      if (existing.length > 0) {
        if (!cancelled) {
          navigate(`/studio/${existing[0].id}`, { replace: true });
        }
        return;
      }

      const created = await createProject('My First Design', 'white');
      if (!cancelled) {
        onProjectSaved(created);
        navigate(`/studio/${created.id}`, { replace: true });
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [projectId, navigate, onProjectSaved]);

  if (loading || !project) {
    return (
      <div className="h-[calc(100vh-4rem)] flex items-center justify-center bg-surface text-sm text-on-surface-variant">
        Loading studio workspace...
      </div>
    );
  }

  return <DesignStudioPage key={project.id} project={project} onProjectSaved={onProjectSaved} />;
}

function AppShell() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<StoredProject[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshProjects = useCallback(async () => {
    const list = await listProjects();
    setProjects(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshProjects();
  }, [refreshProjects]);

  const handleCreateNew = async () => {
    const created = await createProject(`Untitled Design ${projects.length + 1}`, 'white');
    setProjects((prev) => [created, ...prev]);
    navigate(`/studio/${created.id}`);
  };

  const handleRename = async (id: string, newName: string) => {
    await renameProject(id, newName);
    await refreshProjects();
  };

  const handleDuplicate = async (id: string) => {
    await duplicateProject(id);
    await refreshProjects();
  };

  const handleDelete = async (id: string) => {
    await deleteProject(id);
    await refreshProjects();
  };

  const handleProjectSaved = useCallback((updated: StoredProject) => {
    setProjects((prev) => {
      const exists = prev.some((p) => p.id === updated.id);
      if (!exists) return [updated, ...prev];
      return prev
        .map((p) => (p.id === updated.id ? updated : p))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface">
      <Header onCreateNew={handleCreateNew} />
      <Routes>
        <Route
          path="/"
          element={
            <DashboardPage
              projects={projects}
              loading={loading}
              onCreateNew={handleCreateNew}
              onOpenProject={(id) => navigate(`/studio/${id}`)}
              onRenameProject={handleRename}
              onDuplicateProject={handleDuplicate}
              onDeleteProject={handleDelete}
            />
          }
        />
        <Route
          path="/studio"
          element={<StudioRoute onProjectSaved={handleProjectSaved} />}
        />
        <Route
          path="/studio/:projectId"
          element={<StudioRoute onProjectSaved={handleProjectSaved} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

export default App;
