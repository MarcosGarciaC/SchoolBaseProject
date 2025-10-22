import { Route, Routes } from 'react-router-dom';
import Header from './components/header/header';
import Sidebar from './components/Sidebar/Sidebar';
import StudentDashboard from './pages/StudentDashboard/StudentDashboard';
import './App.css';

function App() {
  return (
    <div className="app">
      <Header />
      <div className="app-layout">
        <Sidebar />
        <main className="app-content">
          <Routes>
            <Route path="/" element={<StudentDashboard />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
