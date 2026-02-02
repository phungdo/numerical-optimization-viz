import { useState } from 'react';
import './index.css';
import Exercise1 from './components/Exercise1';
import Exercise2 from './components/Exercise2';
import Exercise3 from './components/Exercise3';
import Exercise4 from './components/Exercise4';
import Exercise5 from './components/Exercise5';
import Exercise6 from './components/Exercise6';
import Exercise7 from './components/Exercise7';

const exercises = [
  { id: 1, title: 'Road Illumination', component: Exercise1 },
  { id: 2, title: 'Chebyshev Ball', component: Exercise2 },
  { id: 3, title: 'Stock Portfolio', component: Exercise3 },
  { id: 4, title: 'Box Optimization', component: Exercise4 },
  { id: 5, title: 'Antenna Placement', component: Exercise5 },
  { id: 6, title: 'Quadratic Forms', component: Exercise6 },
  { id: 7, title: 'Rosenbrock Function', component: Exercise7 },
];

function App() {
  const [activeTab, setActiveTab] = useState(1);

  const ActiveExercise = exercises.find(e => e.id === activeTab)?.component || Exercise1;

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1>🔢 Numerical Optimization - Exercise Sheet 1</h1>
          <p>Phân tích chi tiết & Trực quan hóa tương tác | Lecturer: Hai Yen LE</p>
        </div>
      </header>

      <nav className="tabs-container">
        <div className="tabs">
          {exercises.map(ex => (
            <button
              key={ex.id}
              className={`tab ${activeTab === ex.id ? 'active' : ''}`}
              onClick={() => setActiveTab(ex.id)}
            >
              Ex {ex.id}: {ex.title}
            </button>
          ))}
        </div>
      </nav>

      <main className="main-content">
        <ActiveExercise />
      </main>
    </div>
  );
}

export default App;
