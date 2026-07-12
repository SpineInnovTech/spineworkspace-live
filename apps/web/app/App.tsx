import { RouterProvider } from 'react-router';
import { router } from './routes';
import { AuthProvider } from './context/auth-context';
import { TwinAmbientPanel } from './components/twin/twin-ambient-panel';

/**
 * IntegrateWise - Main Application Entry Point
 * Unified Intelligence Layer for B2B Revenue Teams
 * Twin 2.0 Pro: Ambient AI assistant provides proactive briefings & suggestions
 */
export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
      <TwinAmbientPanel />
    </AuthProvider>
  );
}
