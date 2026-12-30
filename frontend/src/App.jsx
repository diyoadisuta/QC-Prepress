import React, { useCallback, useEffect, useState } from 'react';
import { FolderOpen, Plus, Loader2 } from 'lucide-react';
import { apiFetch } from './api/client';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { LoginScreen } from './components/LoginScreen';
import { Navbar } from './components/Navbar';
import { JobDrawer } from './components/JobDrawer';
import { JobBanner } from './components/JobBanner';
import { ConfirmModal } from './components/modals/ConfirmModal';
import { GuideModal } from './components/modals/GuideModal';
import CreateJobModal from './components/modals/CreateJobModal';
import EditJobModal from './components/modals/EditJobModal';
import PinModal from './components/modals/PinModal';
import TemplateModal from './components/modals/TemplateModal';
import InspectorView from './components/inspector/InspectorView';
import ComparatorView from './components/comparator/ComparatorView';
import ChecklistView from './components/checklist/ChecklistView';
import ApprovalView from './components/approval/ApprovalView';
import AuditView from './components/audit/AuditView';

const AUTH_KEY = 'qc_prepress_user';

function MainApp() {
  const { showToast } = useToast();
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [jobs, setJobs] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [jobDetail, setJobDetail] = useState(null);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [activeTab, setActiveTab] = useState('inspector');
  const [activeStage, setActiveStage] = useState('ONEUP');
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Modals
  const [createOpen, setCreateOpen] = useState(false);
  const [editJobTarget, setEditJobTarget] = useState(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [pinModalState, setPinModalState] = useState({
    open: false,
    stage: 'ONEUP',
    coords: { x_pct: 50, y_pct: 50 },
    initialTitle: '',
    initialComment: '',
  });
  const [confirmState, setConfirmState] = useState({
    open: false,
    title: '',
    message: '',
    confirmLabel: 'Ya, Lanjutkan',
    danger: false,
    onConfirm: null,
  });

  const handleLogin = (loggedUser) => {
    setUser(loggedUser);
    localStorage.setItem(AUTH_KEY, JSON.stringify(loggedUser));
    showToast(`Selamat datang, ${loggedUser.full_name}`, 'success');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem(AUTH_KEY);
    setJobDetail(null);
    setSelectedJobId(null);
  };

  const loadJobsAndDashboard = useCallback(
    async (preferJobId = null) => {
      setLoadingJobs(true);
      try {
        const [jobsRes, dashRes] = await Promise.all([
          apiFetch('/api/jobs'),
          apiFetch('/api/dashboard'),
        ]);
        const list = jobsRes.items || jobsRes || [];
        setJobs(list);
        setDashboard(dashRes);

        const targetId =
          preferJobId ||
          (list.some((j) => j.id === selectedJobId) ? selectedJobId : list[0]?.id || null);
        if (targetId) {
          setSelectedJobId(targetId);
        } else {
          setSelectedJobId(null);
          setJobDetail(null);
        }
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoadingJobs(false);
      }
    },
    [selectedJobId, showToast]
  );

  const loadJobDetail = useCallback(
    async (jobId) => {
      if (!jobId) return;
      setLoadingDetail(true);
      try {
        const detail = await apiFetch(`/api/jobs/${jobId}`);
        setJobDetail(detail);
        // Also refresh jobs list counts quietly
        const [jobsRes, dashRes] = await Promise.all([
          apiFetch('/api/jobs'),
          apiFetch('/api/dashboard'),
        ]);
        setJobs(jobsRes.items || jobsRes || []);
        setDashboard(dashRes);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoadingDetail(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (user) {
      loadJobsAndDashboard();
    }
  }, [user]);

  useEffect(() => {
    if (user && selectedJobId) {
      loadJobDetail(selectedJobId);
    }
  }, [user, selectedJobId, loadJobDetail]);

  const handleDeleteJob = (job) => {
    setConfirmState({
      open: true,
      title: `Hapus Job ${job.job_number}?`,
      message: `Seluruh file, pin masalah, checklist F4, dan riwayat approval untuk "${job.product_name}" akan dihapus permanen.`,
      confirmLabel: 'Hapus Job',
      danger: true,
      onConfirm: async () => {
        try {
          await apiFetch(`/api/jobs/${job.id}`, { method: 'DELETE' });
          showToast(`Job ${job.job_number} dihapus`, 'info');
          await loadJobsAndDashboard();
        } catch (err) {
          showToast(err.message, 'error');
        }
      },
    });
  };

  if (!user) {
    return (
      <>
        <LoginScreen
          onLoginSuccess={handleLogin}
          onOpenGuide={() => setGuideOpen(true)}
        />
        <GuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
      </>
    );
  }

  return (
    <div className="min-h-screen pb-10">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 pt-3">
        <Navbar
          user={user}
          activeTab={activeTab}
          onSwitchTab={setActiveTab}
          jobCount={jobs.length}
          onToggleDrawer={() => setDrawerOpen((v) => !v)}
          onOpenGuide={() => setGuideOpen(true)}
          onOpenTemplate={() => setTemplateOpen(true)}
          onOpenCreateJob={() => setCreateOpen(true)}
          onLogout={handleLogout}
        />
      </div>

      <JobDrawer
        open={drawerOpen}
        jobs={jobs}
        selectedJobId={selectedJobId}
        onClose={() => setDrawerOpen(false)}
        onSelectJob={(id) => setSelectedJobId(id)}
        onEditJob={(job) => setEditJobTarget(job)}
        onDeleteJob={handleDeleteJob}
      />

      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 pt-4 space-y-4">
        {loadingJobs && !jobDetail ? (
          <div className="glass-panel rounded-3xl p-12 text-center flex flex-col items-center gap-3">
            <Loader2 className="w-7 h-7 animate-spin text-blue-600" />
            <span className="text-xs font-semibold text-[var(--text-muted)]">
              Memuat workspace PrepressQC...
            </span>
          </div>
        ) : !jobDetail ? (
          <div className="glass-panel rounded-3xl p-14 text-center space-y-4 max-w-lg mx-auto mt-10">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-500/12 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <FolderOpen className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-extrabold text-[var(--text-strong)]">
              Belum Ada Job Terpilih
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Buat Job QC baru secara manual, tarik dari Odoo Manufacturing Order, atau scan foto SPK untuk mulai bekerja.
            </p>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition"
            >
              <Plus className="w-4 h-4" />
              Buat Job Baru
            </button>
          </div>
        ) : (
          <>
            <JobBanner
              jobDetail={jobDetail}
              dashboard={dashboard}
              onEditJob={(j) => setEditJobTarget(j)}
              onDeleteJob={handleDeleteJob}
              onGoApproval={() => setActiveTab('approval')}
            />

            {loadingDetail && (
              <div className="fixed bottom-4 left-4 z-40 px-3 py-1.5 rounded-full glass-panel text-[11px] font-semibold text-[var(--text-strong)] flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
                Menyinkronkan data...
              </div>
            )}

            {activeTab === 'inspector' && (
              <InspectorView
                jobDetail={jobDetail}
                user={user}
                activeStage={activeStage}
                onStageChange={setActiveStage}
                onRefreshJob={loadJobDetail}
                onOpenPinModal={(opts) =>
                  setPinModalState({ open: true, ...opts })
                }
                onRequestConfirm={(cfg) =>
                  setConfirmState({ open: true, ...cfg })
                }
              />
            )}

            {activeTab === 'comparator' && (
              <ComparatorView
                jobDetail={jobDetail}
                user={user}
                onRefreshJob={loadJobDetail}
                onOpenPinModal={(opts) =>
                  setPinModalState({ open: true, ...opts })
                }
              />
            )}

            {activeTab === 'checklist' && (
              <ChecklistView
                jobDetail={jobDetail}
                user={user}
                onRefreshJob={loadJobDetail}
              />
            )}

            {activeTab === 'approval' && (
              <ApprovalView
                jobDetail={jobDetail}
                user={user}
                onRefreshJob={loadJobDetail}
              />
            )}

            {activeTab === 'audit' && <AuditView jobDetail={jobDetail} />}
          </>
        )}
      </main>

      {/* Modals */}
      <CreateJobModal
        open={createOpen}
        user={user}
        onClose={() => setCreateOpen(false)}
        onCreated={(created) => loadJobsAndDashboard(created.id)}
      />

      <EditJobModal
        open={Boolean(editJobTarget)}
        job={editJobTarget}
        user={user}
        onClose={() => setEditJobTarget(null)}
        onSaved={() => loadJobDetail(selectedJobId)}
      />

      <PinModal
        open={pinModalState.open}
        jobId={selectedJobId}
        stage={pinModalState.stage}
        user={user}
        coords={pinModalState.coords}
        initialTitle={pinModalState.initialTitle}
        initialComment={pinModalState.initialComment}
        onClose={() => setPinModalState((s) => ({ ...s, open: false }))}
        onCreated={() => loadJobDetail(selectedJobId)}
      />

      <TemplateModal
        open={templateOpen}
        onClose={() => setTemplateOpen(false)}
      />

      <GuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />

      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        danger={confirmState.danger}
        onCancel={() => setConfirmState((s) => ({ ...s, open: false }))}
        onConfirm={async () => {
          const fn = confirmState.onConfirm;
          setConfirmState((s) => ({ ...s, open: false }));
          if (fn) await fn();
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <MainApp />
      </ToastProvider>
    </ThemeProvider>
  );
}
