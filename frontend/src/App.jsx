import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import ContainerDetail from './pages/ContainerDetail.jsx';
import AddContainer from './pages/AddContainer.jsx';
import { ToastProvider } from './context/ToastContext.jsx';

export default function App() {
  return (
    <ToastProvider>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/"                        element={<Home />} />
            <Route path="/containers/new"          element={<AddContainer />} />
            <Route path="/containers/:id"          element={<ContainerDetail />} />
            <Route path="/containers/:id/edit"     element={<AddContainer />} />
          </Routes>
        </main>
      </div>
    </ToastProvider>
  );
}
