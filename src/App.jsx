import { BrowserRouter, Route, Routes } from 'react-router';
import './App.css';
import SideBar from './components/SideBar';
import Body from './components/Body';
import Dashboard from './components/Dashboard/Dashboard';
import Schedule from './components/Schedule/Schedule';

function App() {
  return (
    <BrowserRouter basename="/">
      <Routes>
        <Route path="/" element={<Body />}>
          <Route index element={<Dashboard />} />
          <Route path="/schedule" element={<Schedule />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
