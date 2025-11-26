import { useState } from 'react'
import './App.css'
import { Route, Routes, Navigate } from 'react-router-dom'

import Sidebar from "./components/Sidebar/Sidebar";
import Header from './components/Header/Header';
import Dashboard from './pages/Dashboard/Dashboard'
import Students from './pages/Students/Students';
import AddStudent from './pages/AddStudent/AddStudent';

function App() {

  return (
    <div className='app'>
      <Sidebar />
      <div className="main-area with-sidebar">
        <div className='header'>
          <Header/>
        </div>
        <div className="content">
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="*" element={<Navigate to="/dashboard" />} />
            <Route path='/students' element={<Students/>}/>
            <Route path='/students/add' element={<AddStudent/>}/>
          </Routes>
        </div>

      </div>
    </div>
  )
}

export default App
