import { Outlet, createRootRoute, useLocation } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import Header from '../components/Header'

export const Route = createRootRoute({
  notFoundComponent: () => (
    <div className="min-h-[60vh] flex items-center justify-center text-gray-300">
      <div className="text-center">
        <div className="text-6xl mb-2">🗺️</div>
        <h1 className="text-xl font-semibold">Page not found</h1>
        <p className="text-sm text-gray-400">Use the navigation to continue.</p>
      </div>
    </div>
  ),
  component: () => {
    const location = useLocation();
    const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
    
    return (
      <>
        {!isAuthPage && <Header />}
        <main className={`${isAuthPage ? '' : 'min-h-screen'}`}>
          <Outlet />
        </main>

        {/* ✅ Use this for router debugging */}
        <TanStackRouterDevtools position="bottom-right" />
      </>
    );
  },
})
