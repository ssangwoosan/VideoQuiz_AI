import { useState } from 'react'
import './App.css'
import Sidebar from './components/Sidebar.tsx'
import VideoUploader from './components/VideoUploader'

function App() {
  const [currentView, setCurrentView] = useState<'upload' | 'test'>('upload')

  return (
    <div className="app-layout">
      <Sidebar currentView={currentView} setCurrentView={setCurrentView} />
      <main className="main-content">
        {currentView === 'upload' ? (
          <VideoUploader />
        ) : (
          <div className="test-placeholder">
            <h1>Тест одним кликом</h1>
            <p>Создайте тест персонально сгенерированным ИИ</p>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
