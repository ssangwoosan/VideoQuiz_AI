import '../styles/Sidebar.css'

interface SidebarProps {
  currentView: 'upload' | 'test'
  setCurrentView: (view: 'upload' | 'test') => void
}

export default function Sidebar({ currentView, setCurrentView }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        {/* Replace with your logo/image */}
        <div className="logo-placeholder">
          <img src="/logo.png" alt="Video Quiz" />
        </div>
      </div>

      <nav className="sidebar-nav">
        <button
          className={`nav-item ${currentView === 'upload' ? 'active' : ''}`}
          onClick={() => setCurrentView('upload')}
        >
          <span className="nav-icon">💬</span>
          <span className="nav-label">Чаты</span>
        </button>

        <button className="nav-item new-chat">
          <span className="nav-icon">+</span>
          <span className="nav-label">Начать новый чат</span>
        </button>

        <button
          className={`nav-item ${currentView === 'test' ? 'active' : ''}`}
          onClick={() => setCurrentView('test')}
        >
          <span className="nav-icon">📝</span>
          <span className="nav-label">Тест Менеджмент (Лекция 1)</span>
        </button>

        <div className="nav-divider"></div>

        <button className="nav-item">
          <span className="nav-icon">👥</span>
          <span className="nav-label">Группы</span>
        </button>
      </nav>
    </aside>
  )
}