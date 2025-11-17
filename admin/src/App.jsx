import { useState } from 'react'
import './App.css'
import { Route, Routes, Navigate } from 'react-router-dom'

import Sidebar from "./components/Sidebar/Sidebar";
import Header from './components/Header/Header';
import Dashboard from './pages/Dashboard/Dashboard'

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
          </Routes>
        </div>

      </div>
    </div>
  )
}

export default App
