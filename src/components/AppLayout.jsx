import { Outlet } from 'react-router-dom'
import './AppLayout.css'

function AppLayout() {

  return (
    <div className="app-shell">
      <main className="app-main">
        <div className="app-container">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default AppLayout
