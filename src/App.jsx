// Main App with Routing
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import Home from './components/Home/Home';
import IdeaPlanning from './components/IdeaPlanning/IdeaPlanning';
import GoalSetting from './components/GoalSetting/GoalSetting';
import TechRoadmap from './components/TechRoadmap/TechRoadmap';
import TechTree from './components/TechTree/TechTree';
import Schedule from './components/GanttChart/Schedule';
import TeamManagement from './components/TeamManagement/TeamManagement';
import Projects from './components/Projects/Projects';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="idea" element={<IdeaPlanning />} />
          <Route path="goals" element={<GoalSetting />} />
          <Route path="roadmap" element={<TechRoadmap />} />
          <Route path="techTree" element={<TechTree />} />
          <Route path="schedule" element={<Schedule />} />
          <Route path="team" element={<TeamManagement />} />
          <Route path="projects" element={<Projects />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
