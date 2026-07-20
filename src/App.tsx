import { Navigate, Route, Routes } from 'react-router-dom';
import ExerciseNav from './components/ExerciseNav';
import Exercise1 from './pages/Exercise1';
import Exercise2 from './pages/Exercise2';
import './App.css';

export default function App() {
  return (
    <div className="app">
      <ExerciseNav />
      <Routes>
        <Route path="/" element={<Navigate to="/exercise1" replace />} />
        <Route path="/exercise1" element={<Exercise1 />} />
        <Route path="/exercise2" element={<Exercise2 />} />
      </Routes>
    </div>
  );
}
