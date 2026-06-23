import { useDropzone } from 'react-dropzone'
import { useCallback } from 'react'
import { UploadCloud, FileText, X, CheckCircle2 } from 'lucide-react'
import useStore from '../store/useStore'

const ACCEPTED = {
  'application/pdf': ['.pdf'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function fileIcon(name = '') {
  if (name.endsWith('.pdf')) return '📄'
  if (name.endsWith('.docx') || name.endsWith('.doc')) return '📝'
  return '📎'
}

export default function ResumeDropzone() {
  const { resumeFile, setResumeFile } = useStore()

  const onDrop = useCallback((accepted, rejected) => {
    if (accepted[0]) setResumeFile(accepted[0])
  }, [setResumeFile])

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  })

  /* ── File selected ─────────────────────────────────── */
  if (resumeFile) {
    return (
      <div
        className="rounded-2xl p-4 flex items-center gap-4 animate-fade-up"
        style={{
          background: 'rgba(124,58,237,0.08)',
          border: '1px solid rgba(124,58,237,0.3)',
          boxShadow: '0 0 32px rgba(124,58,237,0.12)',
        }}
      >
        {/* Icon */}
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center text-xl shrink-0"
          style={{ background: 'rgba(124,58,237,0.15)' }}
        >
          {fileIcon(resumeFile.name)}
        </div>

        {/* Meta */}
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm text-white truncate">{resumeFile.name}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-xs text-slate-500">{formatBytes(resumeFile.size)}</span>
            <span className="flex items-center gap-1 text-xs text-green-400">
              <CheckCircle2 size={10} />
              Ready
            </span>
          </div>
        </div>

        {/* Remove */}
        <button
          onClick={() => setResumeFile(null)}
          aria-label="Remove file"
          className="w-8 h-8 rounded-full flex items-center justify-center transition-colors shrink-0"
          style={{ background: 'rgba(255,255,255,0.05)' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(244,114,182,0.15)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
        >
          <X size={13} className="text-slate-400" />
        </button>
      </div>
    )
  }

  /* ── Dropzone ──────────────────────────────────────── */
  const borderColor = isDragReject
    ? 'rgba(244,114,182,0.6)'
    : isDragActive
    ? 'rgba(139,92,246,0.7)'
    : 'rgba(255,255,255,0.09)'

  return (
    <div
      {...getRootProps()}
      className="relative rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 group overflow-hidden"
      style={{
        border: `2px dashed ${borderColor}`,
        background: isDragActive
          ? 'rgba(124,58,237,0.08)'
          : 'rgba(255,255,255,0.018)',
        boxShadow: isDragActive ? '0 0 48px rgba(124,58,237,0.15) inset' : 'none',
      }}
    >
      <input {...getInputProps()} />

      {/* Animated glow on hover */}
      <div
        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 50% 80%, rgba(124,58,237,0.07), transparent 70%)',
        }}
      />

      <div className="relative flex flex-col items-center gap-3">
        {/* Upload icon */}
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-105"
          style={{
            background: isDragActive
              ? 'rgba(124,58,237,0.25)'
              : 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.07)',
          }}
        >
          <UploadCloud
            size={28}
            className="transition-colors duration-200"
            style={{ color: isDragActive ? '#a78bfa' : 'rgba(100,116,139,0.8)' }}
          />
        </div>

        <div>
          <p className="font-semibold text-sm text-white">
            {isDragReject
              ? 'File type not supported'
              : isDragActive
              ? 'Release to upload!'
              : 'Drag & drop your resume'}
          </p>
          <p className="text-xs mt-1" style={{ color: 'rgba(100,116,139,0.7)' }}>
            PDF, DOC, DOCX — max 10 MB
          </p>
        </div>

        <button
          type="button"
          className="mt-1 px-5 py-2 rounded-full text-xs font-semibold transition-all duration-200 hover:scale-105"
          style={{
            background: 'rgba(124,58,237,0.18)',
            border: '1px solid rgba(124,58,237,0.3)',
            color: '#c4b5fd',
          }}
        >
          Browse files
        </button>
      </div>
    </div>
  )
}
