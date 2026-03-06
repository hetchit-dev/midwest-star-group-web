import { BrowserRouter, Route, Routes } from 'react-router';
import './App.css';
import SideBar from './components/SideBar';
import Body from './components/Body';
import Dashboard from './components/Dashboard/Dashboard';
import Schedule from './components/Schedule/Schedule';
import Categories from './components/Categories/Categories';

function App() {
  return (
    <BrowserRouter basename="/">
      <Routes>
        <Route path="/" element={<Body />}>
          <Route index element={<Dashboard />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/categories" element={<Categories />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
