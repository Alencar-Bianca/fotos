/* eslint-disable no-unused-vars */
import "./App.css";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom";
import DashboardAdmin from "./pages/DashboardAdmin/DashboardAdmin";
import Login from "./pages/Login/Login";
import UsersAdmin from "./pages/UsersAdmin/UsersAdmin";
import ImageAdmin from "./pages/ImageAdmin/ImageAdmin";
import SalesAdmin from "./pages/SalesAdmin/SalesAdmin";
import SaquesAdmin from "./pages/SaquesAdmin/SaquesAdmin";
import PostagensAdmin from "./pages/PostagensAdmin/PostagensAdmin";

function AppContent() {
  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<Navigate to="/admin" replace />} />
        <Route path="/admin" element={<DashboardAdmin />} />
        <Route path="/admin/usuarios" element={<UsersAdmin />} />
        <Route path="/admin/imagens" element={<ImageAdmin />} />
        <Route path="/admin/vendas" element={<SalesAdmin />} />
        <Route path="/admin/saques" element={<SaquesAdmin />} />
        <Route path="/admin/postagens" element={<PostagensAdmin />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;