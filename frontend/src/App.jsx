import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import ScreenPage from './pages/ScreenPage'
import HistoryPage from './pages/HistoryPage'

function AmbientBG() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-brand-700/20 blur-[100px]" />
      <div className="absolute top-1/3 -right-40 w-80 h-80 rounded-full bg-pink-600/15 blur-[100px]" />
      <div className="absolute bottom-0 left-1/3 w-72 h-72 rounded-full bg-cyan-600/10 blur-[100px]" />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AmbientBG />
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<ScreenPage />} />
          <Route path="/history" element={<HistoryPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}
