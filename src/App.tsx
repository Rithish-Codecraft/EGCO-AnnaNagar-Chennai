import { useCallback, useEffect, useState } from 'react';
import { CustomerPortal } from './components/customer/CustomerPortal';
import { ManagerPortal } from './components/manager/ManagerPortal';
import { OwnerPortal } from './components/owner/OwnerPortal';

function normalizePath(pathname: string): '/' | '/manager' | '/owner' {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/manager') return '/manager';
  if (clean === '/owner') return '/owner';
  return '/';
}

export function App() {
  const [route, setRoute] = useState<'/' | '/manager' | '/owner'>(() =>
    normalizePath(window.location.pathname)
  );

  useEffect(() => {
    const onPopState = () => setRoute(normalizePath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string) => {
    const target = normalizePath(path);
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  if (route === '/manager') return <ManagerPortal onNavigate={navigate} />;
  if (route === '/owner') return <OwnerPortal onNavigate={navigate} />;
  return <CustomerPortal onNavigate={navigate} />;
}

export default App;
