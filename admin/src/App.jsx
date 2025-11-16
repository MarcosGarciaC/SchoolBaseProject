import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

import Sidebar from "./components/Sidebar/Sidebar";


function App() {
  const [count, setCount] = useState(0)

  return (
    <div className='app'>
      <Sidebar />
      <div className="main">
        <div className="content">
        
        </div>
      </div>
    </div>
  )
}

export default App
