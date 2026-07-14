  import { useState } from 'react';
  import { AuthProvider, useAuth } from './lib/auth.jsx';
  import { ToastProvider } from './components/ui/Toast.jsx';
  import Spinner from './components/ui/Spinner.jsx';
  import Login from './pages/Login.jsx';
  import Layout from './app/layout.jsx';
  import DashboardPage from './app/page.jsx';
  import ProductosPage from './app/productos/page.jsx';
  import CategoriasPage from './app/categorias/page.jsx';
  import MarcasPage from './app/marcas/page.jsx';
  import ProveedoresPage from './app/proveedores/page.jsx';
  import UsuariosPage from './app/usuarios/page.jsx';

  function AppContent() {
    const { user, loading } = useAuth();
    const [page, setPage] = useState('dashboard');
    const [detalleMov, setDetalleMov] = useState(null);

    if (loading) return <Spinner size={40} className="min-h-screen" />;
    if (!user) return <Login />;

    const handleNavigate = (key) => {
      setDetalleMov(null);
      setPage(key);
    };



    return (
      <Layout current={page} onNavigate={handleNavigate}>
        {renderPage()}
      </Layout>
    );
  }

  export default function App() {
    return (
      <ToastProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ToastProvider>
    );
  }
