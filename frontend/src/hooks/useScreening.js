import { useCallback, useEffect, useRef } from 'react'
import { screenResume, getHistory } from '../api/screening'
import useStore from '../store/useStore'

export function useScreening() {
  const {
    resumeFile, jobDescription,
    isLoading, result, error, progress,
    setLoading, setResult, setError, setProgress, appendHistory, setHistory,
  } = useStore()

  const timerRef = useRef(null)

  const startProgress = useCallback(() => {
    setProgress(0)
    let p = 0
    timerRef.current = setInterval(() => {
      p = p + (90 - p) * 0.07
      setProgress(Math.min(Math.round(p), 89))
    }, 300)
  }, [setProgress])

  const stopProgress = useCallback(() => {
    clearInterval(timerRef.current)
  }, [])

  useEffect(() => () => clearInterval(timerRef.current), [])

  const run = useCallback(async () => {
    if (!resumeFile || !jobDescription.trim()) return
    setLoading(true)
    startProgress()

    try {
      const data = await screenResume(resumeFile, jobDescription)
      stopProgress()
      setResult(data)

      // Append to store history
      appendHistory({
        id:        data.id,
        fileName:  resumeFile.name,
        fileSize:  resumeFile.size,
        score:     data.score,
        decision:  data.decision,
        summary:   data.summary,
        timestamp: new Date().toISOString(),
      })
    } catch (err) {
      stopProgress()
      setError(err.message)
    }
  }, [resumeFile, jobDescription, setLoading, setResult, setError,
      appendHistory, startProgress, stopProgress])

  // Pull persisted history from backend on first mount of a page that needs it
  const loadHistory = useCallback(async () => {
    try {
      const records = await getHistory(50)
      setHistory(records)
    } catch (_) {
      // backend might not be running yet — fail silently
    }
  }, [setHistory])

  return { run, loadHistory, isLoading, result, error, progress }
}