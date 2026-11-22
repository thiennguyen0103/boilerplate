import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  redirect,
} from '@tanstack/react-router';
import { AdminLayout } from '../layouts/admin-layout';
import { AppProviders } from '../providers/app-providers';
import { NotFoundPage } from '../../components/shared/not-found-page';
import { ensureSession } from '../../features/auth/lib/session';
import { LoginPage } from '../../features/auth/pages/login-page';
import { DashboardPage } from '../../features/dashboard/pages/dashboard-page';

const rootRoute = createRootRoute({
  component: function RootLayout() {
    return (
      <AppProviders>
        <Outlet />
      </AppProviders>
    );
  },
  notFoundComponent: NotFoundPage,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  beforeLoad: async () => {
    const user = await ensureSession();
    if (user) {
      throw redirect({ to: '/' });
    }
  },
  component: LoginPage,
});

const authenticatedRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'authenticated',
  beforeLoad: async () => {
    const user = await ensureSession();
    if (!user) {
      throw redirect({ to: '/login' });
    }
  },
  component: AdminLayout,
});

const dashboardRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/',
  component: DashboardPage,
});

const routeTree = rootRoute.addChildren([
  loginRoute,
  authenticatedRoute.addChildren([dashboardRoute]),
]);

export const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
