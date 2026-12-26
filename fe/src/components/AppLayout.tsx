import { useState } from 'react'
import type { ReactNode } from 'react'
import './AppLayout.css'

interface AppLayoutProps {
  children: ReactNode
}

interface HeaderProps {
  sidebarOpen: boolean
  onToggleSidebar: () => void
}

function Header({ sidebarOpen, onToggleSidebar }: HeaderProps) {
  return (
    <header className="app-header">
      <button
        className="sidebar-toggle"
        type="button"
        aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
        aria-expanded={sidebarOpen}
        aria-controls="app-sidebar"
        onClick={onToggleSidebar}
      >
        {sidebarOpen ? (
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M4 5h12M4 10h12M4 15h12" />
          </svg>
        ) : (
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3 4h14M3 10h14M3 16h14M7 4v12" />
          </svg>
        )}
      </button>
      <a className="app-brand" href="/" aria-label="Inventory Hub home">
        <span className="app-brand-mark" aria-hidden="true">
          I
        </span>
        <span>Inventory Hub</span>
      </a>
      <span className="app-header-label">Management workspace</span>
    </header>
  )
}

function Sidebar({ open }: { open: boolean }) {
  const isCompanyPage = window.location.pathname.startsWith('/company')
  const isInventoryPage = window.location.pathname.startsWith('/inventory')
    || window.location.pathname === '/'
  const isUsersPage = window.location.pathname.startsWith('/users')
  const isChatSupportPage = window.location.pathname.startsWith('/chat-support')

  return (
    <aside className="app-sidebar" id="app-sidebar" hidden={!open}>
      <p className="app-sidebar-heading">WORKSPACE</p>
      <nav aria-label="Main navigation">
        <a
          className={`app-nav-link${isInventoryPage ? ' app-nav-link-active' : ''}`}
          href="/"
          aria-current={isInventoryPage ? 'page' : undefined}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3 5.5 10 2l7 3.5v9L10 18l-7-3.5z" />
            <path d="m3.3 5.7 6.7 3.5 6.7-3.5M10 9.2V18" />
          </svg>
          <span>Inventory</span>
        </a>
        <a
          className={`app-nav-link${isCompanyPage ? ' app-nav-link-active' : ''}`}
          href="/company"
          aria-current={isCompanyPage ? 'page' : undefined}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3 18V5l7-3 7 3v13M1.5 18h17M7 7h1m4 0h1M7 10h1m4 0h1M8 18v-4h4v4" />
          </svg>
          <span>Company</span>
        </a>
        <a
          className={`app-nav-link${isUsersPage ? ' app-nav-link-active' : ''}`}
          href="/users"
          aria-current={isUsersPage ? 'page' : undefined}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M7.5 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 17v-1a5.5 5.5 0 0 1 11 0v1H2ZM13 4a3 3 0 0 1 0 5.8M15 12a5.5 5.5 0 0 1 3 5" />
          </svg>
          <span>Users</span>
        </a>
        <a
          className={`app-nav-link${isChatSupportPage ? ' app-nav-link-active' : ''}`}
          href="/chat-support"
          aria-current={isChatSupportPage ? 'page' : undefined}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3 4.5A2.5 2.5 0 0 1 5.5 2h9A2.5 2.5 0 0 1 17 4.5v7a2.5 2.5 0 0 1-2.5 2.5H9l-4.5 3v-3.1A2.5 2.5 0 0 1 3 11.5z" />
            <path d="M6.5 7h7M6.5 10h4" />
          </svg>
          <span>Chat Support</span>
        </a>
      </nav>
    </aside>
  )
}

function Footer() {
  return (
    <footer className="app-footer">
      <span>Inventory Hub</span>
      <span>Inventory management</span>
    </footer>
  )
}

function AppLayout({ children }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <div className={`app-shell${sidebarOpen ? '' : ' app-shell-sidebar-closed'}`}>
      <Header
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((open) => !open)}
      />
      <div className="app-layout-body">
        <Sidebar open={sidebarOpen} />
        <div className="app-workspace">
          <div className="app-page-content">{children}</div>
          <Footer />
        </div>
      </div>
    </div>
  )
}

export default AppLayout
