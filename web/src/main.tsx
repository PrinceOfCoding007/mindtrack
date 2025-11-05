/**
 * MindTrack Web App Entry Point
 */
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Journal } from './pages/Journal'
import { Settings } from './pages/Settings'
import { Login } from './pages/Login'
import { ProfessionalDashboard } from './pages/ProfessionalDashboard'
import { Welcome } from './pages/Welcome'
import { ProfessionalChat } from './pages/ProfessionalChat'
import { VoiceChat } from './pages/VoiceChat'
import { HomePage } from './pages/HomePage'
import './styles/global.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/dashboard" element={<ProfessionalDashboard />} />
        <Route path="/chat" element={<ProfessionalChat />} />
        <Route path="/voice" element={<VoiceChat />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
)
