import { create } from 'zustand';
import {
  BASE_ONLY_CONFIG,
  COMPANY,
  DEFAULT_PROJECT_CONFIG,
} from '@/config/company';
import type {
  CameraPresetId,
  ExtraKey,
  FacadeId,
  FrameColorId,
  ProjectConfig,
  TimeOfDay,
} from '@/types';
import { loadSavedConfig, persistConfig } from '@/utils/storage';

interface ToastMessage {
  id: number;
  text: string;
}

interface AppState {
  config: ProjectConfig;
  activeProjectId: string;
  timeOfDay: TimeOfDay;
  cameraPreset: CameraPresetId;
  presetNonce: number;
  cameraResetNonce: number;
  zoomEvent: { dir: 1 | -1; id: number };
  isConfiguratorOpen: boolean;
  projectPageId: string | null;
  howWeWorkOpen: boolean;
  compareBaseline: { projectId: string; config: ProjectConfig } | null;
  openProjectId: string | null;
  formProject: string;
  prefillComment: string | null;
  prefer2D: boolean;
  hasSavedSnapshot: boolean;
  savedAtLabel: string | null;
  toast: ToastMessage | null;

  setFacade: (facade: FacadeId) => void;
  setFrameColor: (frameColor: FrameColorId) => void;
  toggleOption: (key: ExtraKey) => void;
  setTimeOfDay: (time: TimeOfDay) => void;
  setCameraPreset: (preset: CameraPresetId) => void;
  resetCamera: () => void;
  requestZoom: (dir: 1 | -1) => void;
  resetConfig: () => void;
  setBaseOnlyConfig: () => void;
  applyConfig: (config: ProjectConfig) => void;
  saveProject: () => boolean;
  openConfigurator: (preset?: CameraPresetId, projectId?: string) => void;
  setActiveProject: (projectId: string) => void;
  closeConfigurator: () => void;
  openProject: (id: string) => void;
  closeProject: () => void;
  openProjectPage: (id: string) => void;
  closeProjectPage: () => void;
  setProjectPage: (id: string | null) => void;
  openHowWeWork: () => void;
  closeHowWeWork: () => void;
  setHowWeWork: (open: boolean) => void;
  setCompareBaseline: (baseline: { projectId: string; config: ProjectConfig }) => void;
  requestProjectInForm: (projectCode: string) => void;
  sendCommentToForm: (comment: string, projectLabel?: string) => void;
  clearPrefillComment: () => void;
  togglePrefer2D: () => void;
  showToast: (text: string) => void;
  clearToast: () => void;
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;

const initialSaved =
  typeof window !== 'undefined' ? loadSavedConfig() : { config: null, restoredAt: null };

export const useStore = create<AppState>((set, get) => ({
  config: initialSaved.config ?? { ...DEFAULT_PROJECT_CONFIG },
  activeProjectId: 'monolith-01',
  timeOfDay: 'day',
  cameraPreset: 'facade',
  presetNonce: 0,
  cameraResetNonce: 0,
  zoomEvent: { dir: 1, id: 0 },
  isConfiguratorOpen: false,
  projectPageId: null,
  howWeWorkOpen: false,
  compareBaseline: null,
  openProjectId: null,
  formProject: 'MONOLITH 01 — 180 м²',
  prefillComment: null,
  prefer2D: false,
  hasSavedSnapshot: Boolean(initialSaved.config),
  savedAtLabel: initialSaved.restoredAt,
  toast: null,

  setFacade: (facade) => set((s) => ({ config: { ...s.config, facade } })),
  setFrameColor: (frameColor) =>
    set((s) => ({ config: { ...s.config, frameColor } })),
  toggleOption: (key) =>
    set((s) => ({
      config: { ...s.config, [key]: !s.config[key] },
    })),
  setTimeOfDay: (timeOfDay) => set({ timeOfDay }),
  setCameraPreset: (cameraPreset) =>
    set((s) => ({
      cameraPreset,
      presetNonce: s.presetNonce + 1,
      cameraResetNonce: s.cameraResetNonce + 1,
    })),
  resetCamera: () =>
    set((s) => ({
      cameraPreset: 'facade',
      presetNonce: s.presetNonce + 1,
      cameraResetNonce: s.cameraResetNonce + 1,
    })),
  requestZoom: (dir) =>
    set((s) => ({
      zoomEvent: { dir, id: s.zoomEvent.id + 1 },
    })),
  resetConfig: () => {
    set({
      config: { ...DEFAULT_PROJECT_CONFIG },
      timeOfDay: 'day',
      cameraPreset: 'facade',
      presetNonce: get().presetNonce + 1,
      cameraResetNonce: get().cameraResetNonce + 1,
    });
    get().showToast('Настройки возвращены к исходной комплектации');
  },
  setBaseOnlyConfig: () => {
    set({ config: { ...BASE_ONLY_CONFIG } });
    get().showToast('Оставлены только базовые параметры — дополнительные опции отключены');
  },
  applyConfig: (config) => set({ config: { ...config } }),
  saveProject: () => {
    const result = persistConfig(get().config);
    if (result.ok) {
      set({
        hasSavedSnapshot: true,
        savedAtLabel: result.payload.savedAt,
      });
      get().showToast('Проект сохранён в этом браузере');
    } else if (result.error) {
      get().showToast(result.error);
    }
    return result.ok;
  },
  openConfigurator: (preset, projectId) =>
    set((s) => ({
      isConfiguratorOpen: true,
      ...(projectId ? { activeProjectId: projectId } : {}),
      ...(preset || projectId
        ? {
            cameraPreset: preset ?? 'facade',
            presetNonce: s.presetNonce + 1,
            cameraResetNonce: s.cameraResetNonce + 1,
          }
        : {}),
    })),
  setActiveProject: (projectId) =>
    set((s) => ({
      activeProjectId: projectId,
      cameraPreset: 'facade',
      presetNonce: s.presetNonce + 1,
      cameraResetNonce: s.cameraResetNonce + 1,
    })),
  closeConfigurator: () => set({ isConfiguratorOpen: false }),
  openProject: (id) => get().openProjectPage(id),
  closeProject: () => set({ openProjectId: null }),
  openProjectPage: (id) => {
    set({ openProjectId: null, howWeWorkOpen: false });
    window.location.hash = `project=${id}`;
  },
  closeProjectPage: () => {
    set({ projectPageId: null });
    if (window.location.hash.startsWith('#project=')) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
  },
  setProjectPage: (id) => set({ projectPageId: id, openProjectId: null }),
  openHowWeWork: () => {
    set({ howWeWorkOpen: true, projectPageId: null });
    window.location.hash = 'how-we-work';
  },
  closeHowWeWork: () => {
    set({ howWeWorkOpen: false });
    if (window.location.hash === '#how-we-work') {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
  },
  setHowWeWork: (open) => set(open ? { howWeWorkOpen: true, projectPageId: null } : { howWeWorkOpen: false }),
  setCompareBaseline: (baseline) => set({ compareBaseline: { projectId: baseline.projectId, config: { ...baseline.config } } }),
  requestProjectInForm: (projectCode) => {
    const found = COMPANY.projects.find((item) => item.code === projectCode);
    set({
      openProjectId: null,
      isConfiguratorOpen: false,
      formProject: found ? `${found.code} — ${found.area} м²` : 'MONOLITH 01 — 180 м²',
    });
    window.setTimeout(() => {
      document.getElementById('contacts')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  },
  sendCommentToForm: (comment, projectLabel) => {
    set({
      openProjectId: null,
      isConfiguratorOpen: false,
      prefillComment: comment,
      ...(projectLabel ? { formProject: projectLabel } : {}),
    });
    window.setTimeout(() => {
      document.getElementById('contacts')?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  },
  clearPrefillComment: () => set({ prefillComment: null }),
  togglePrefer2D: () => set((s) => ({ prefer2D: !s.prefer2D })),
  showToast: (text) => {
    if (toastTimer) clearTimeout(toastTimer);
    const id = Date.now();
    set({ toast: { id, text } });
    toastTimer = setTimeout(() => {
      if (get().toast?.id === id) set({ toast: null });
    }, 4200);
  },
  clearToast: () => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ toast: null });
  },
}));
