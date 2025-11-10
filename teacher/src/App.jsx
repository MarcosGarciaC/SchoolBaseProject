import { Routes, Route } from 'react-router-dom'
import './App.css'

// Components
import Sidebar from './components/Sidebar/sidebar.jsx'
import DashboardPage from './Pages/DashboardPage/DashboardPage.jsx'
import Header from './components/Header/Header.jsx'

function App() {
  return (
    <div className="app">
      <Sidebar />
      <div className="main-area">
        <Header />
        <div className="content">
          <Routes>
            <Route path='/' element={<DashboardPage />} />
          </Routes>
        </div>
      </div>
    </div>
  )
}

export default App
