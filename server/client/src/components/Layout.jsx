import { Outlet } from 'react-router-dom'
import { useState } from 'react'
import NavBar from './NavBar'
import Footer from './Footer'
import './Layout.css'

function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen)
  }

  return (
    <div className="layout-container">
      <NavBar onToggleSidebar={toggleSidebar} sidebarOpen={sidebarOpen} />
      
      <main className="main-content">
        <Outlet context={{ sidebarOpen, toggleSidebar }} />
      </main>
      
      <Footer sidebarOpen={sidebarOpen} />
    </div>
  )
}

export default Layout
