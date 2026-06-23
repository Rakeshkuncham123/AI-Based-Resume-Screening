import api from './client'

/**
 * POST /api/upload-resume
 * Vite proxy strips /api → FastAPI receives POST /upload-resume
 *
 * Backend expects multipart/form-data:
 *   file             : File   (the PDF)
 *   job_description  : str    (optional, but used for skill matching)
 *
 * Response shape from backend:
 * {
 *   extracted_text : string (first 500 chars)
 *   features       : { num_skills, experience_years, education_level, projects_count, resume_length }
 *   prediction     : { final_score, decision, ml_score, rule_score }
 *   reasons        : { score, decision, summary, strengths, weaknesses, suggestions }
 * }
 *
 * normaliseResponse() maps this → flat shape the UI store/components expect.
 */
export async function screenResume(resumeFile, jobDescription) {
  const form = new FormData()
  form.append('file', resumeFile)
  form.append('job_description', jobDescription || '')

  const { data } = await api.post('/upload-resume', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

  return normaliseResponse(data)
}

function normaliseResponse(data) {
  const prediction = data.prediction || {}
  const reasons    = data.reasons    || {}
  const features   = data.features   || {}

  const scorePct = Math.round((prediction.final_score ?? 0) * 100)

  // Education label
  const EDU_LABELS = {
    0: 'Not detected',
    1: "Bachelor's degree",
    2: "Master's degree",
    3: 'Doctorate',
  }

  return {
    // Top-level numbers the UI needs directly
    score:         scorePct,
    decision:      prediction.decision ?? 'REJECT',
    summary:       reasons.summary ?? '',

    // Explanation panels
    strengths:     reasons.strengths  ?? [],
    weaknesses:    reasons.weaknesses ?? [],
    suggestions:   reasons.suggestions ?? [],

    // Keywords: skills found → mark as matched; show label for missing ones
    matchedKeywords:  [],        // populate below via JD matching if you want chips
    missingKeywords:  [],

    // Raw features for the stats cards
    features: {
      numSkills:       features.num_skills       ?? 0,
      experienceYears: features.experience_years ?? 0,
      educationLevel:  EDU_LABELS[features.education_level] ?? 'Not detected',
      projectsCount:   features.projects_count   ?? 0,
      resumeLength:    features.resume_length     ?? 0,
    },

    // Pass-through raw scores for debug / detail view
    mlScore:   prediction.ml_score?.hire_probability  ?? null,
    ruleScore: prediction.rule_score?.rule_score       ?? null,

    // For history log
    id: String(Date.now()),
  }
}

export async function getHistory(limit = 20) {
  const { data } = await api.get('/history', { params: { limit } })
  return data.history ?? []
}

export async function getResultById(id) {
  const { data } = await api.get(`/results/${id}`)
  return data
}

export async function clearHistory() {
  await api.delete('/history')
}