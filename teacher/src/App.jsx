import { Routes, Route } from 'react-router-dom'
import './App.css'

// Components
import Sidebar from './components/Sidebar/sidebar.jsx'
import DashboardPage from './Pages/DashboardPage/DashboardPage.jsx'
import Header from './components/Header/Header.jsx'
import StudentsPage from './Pages/StudentsPage/StudentsPage.jsx'
import AssignmentPage from './Pages/AssignmentPage/AssignmentPage.jsx'

function App() {
  return (
    <div className="app">
      <Sidebar />
      <div className="main-area">
        <Header />
        <div className="content">
          <Routes>
            <Route path='/' element={<DashboardPage />} />
            <Route path='/students' element={<StudentsPage />} />
            <Route path='/assignments' element={<AssignmentPage/>}/>
          </Routes>
        </div>
      </div>
    </div>
  )
}

export default App
