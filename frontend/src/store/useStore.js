import { create } from 'zustand'

const useStore = create((set) => ({
  /* ── Upload inputs ──────────────────────────────── */
  resumeFile:     null,
  jobDescription: '',
  setResumeFile:     (file) => set({ resumeFile: file }),
  setJobDescription: (jd)   => set({ jobDescription: jd }),

  /* ── Result / async state ───────────────────────── */
  result:    null,
  isLoading: false,
  error:     null,
  progress:  0,
  setResult:    (result)    => set({ result, isLoading: false, error: null, progress: 100 }),
  setLoading:   (isLoading) => set({ isLoading, error: null }),
  setError:     (error)     => set({ error, isLoading: false, progress: 0 }),
  setProgress:  (progress)  => set({ progress }),

  /* ── History (backed by backend /history endpoint) ── */
  history: [],
  setHistory:    (history)  => set({ history }),
  appendHistory: (entry)    => set((s) => ({ history: [entry, ...s.history].slice(0, 200) })),
  clearHistory:  ()         => set({ history: [] }),

  /* ── Reset to initial form state ───────────────── */
  reset: () =>
    set({
      resumeFile:     null,
      jobDescription: '',
      result:         null,
      isLoading:      false,
      error:          null,
      progress:       0,
    }),
}))

export default useStore