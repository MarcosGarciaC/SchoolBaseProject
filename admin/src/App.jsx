import { useState } from 'react'
import './App.css'
import { Route, Routes, Navigate } from 'react-router-dom'

import Sidebar from "./components/Sidebar/Sidebar";
import Header from './components/Header/Header';
import Dashboard from './pages/Dashboard/Dashboard'
import Students from './pages/Students/Students';
import AddStudent from './pages/AddStudent/AddStudent';
import StudentsInfo from './pages/Students/StudentsInfo/StudentsInfo';
import Teachers from './pages/Teachers/Teachers';
import TeachersInfo from './pages/Teachers/TeachersInfo/TeachersInfo';
import AddTeacher from './pages/AddTeacher/AddTeacher';
import PaymentPage from './pages/PaymentPage/PaymentPage';
import MonthlyPayments from './pages/PaymentPage/MonthlyPayments/MonthlyPayments';

import EmailSection from './pages/EmailSection/EmailSection';

import EditStudent from './pages/EditStudent/EditStudent';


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
            <Route path='/students' element={<Students/>}/>
            <Route path='/students/add' element={<AddStudent/>}/>
            <Route path='/students/:id' element={<StudentsInfo/>}/>
            <Route path="/students/edit/:id" element={<EditStudent />} />
            <Route path='/teachers' element={<Teachers/>}/>
            <Route path='/teachers/:id' element={<TeachersInfo/>}/>
            <Route path='/teachers/add' element={<AddTeacher/>}/>
            <Route path='/payments' element={<PaymentPage/>}/>
            <Route path='/payments/monthly-payments' element={<MonthlyPayments/>}/>
            <Route path="/emails" element={<EmailSection />} />
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </Routes>
        </div>

      </div>
    </div>
  )
}

export default App
