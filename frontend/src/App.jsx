import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import useStore from './store/useStore';

// Pages
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import WorkspacesPage from './pages/WorkspacesPage';
import InboxPage from './pages/InboxPage';
import UsagePage from './pages/UsagePage';
import MemoryPage from './pages/MemoryPage';
import MarketplacePage from './pages/MarketplacePage';
import StudiosPage from './pages/StudiosPage';
import ConnectionsPage from './pages/ConnectionsPage';
import KeyConfigPage from './pages/KeyConfigPage';
import PeoplePage from './pages/PeoplePage';
import ControlPage from './pages/ControlPage';
import SettingsPage from './pages/SettingsPage';
import { CommunityPage, PricingPage, EnterprisePage, DocsPage } from './pages/InfoHubPages';
import ProjectPage from './pages/ProjectPage';
import AgentWorkspacePage from './pages/AgentWorkspacePage';

// Layout
import Shell from './components/layout/Shell';

const ProtectedRoute = ({ children }) => {
  const { token } = useStore();
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<AuthPage />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Shell />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="orchestrator" element={<DashboardPage />} />
          <Route path="workspaces" element={<WorkspacesPage />} />
          <Route path="inbox" element={<InboxPage />} />
          <Route path="usage" element={<UsagePage />} />
          <Route path="memory" element={<MemoryPage />} />
          <Route path="marketplace" element={<MarketplacePage />} />
          <Route path="studios" element={<StudiosPage />} />
          <Route path="connections" element={<ConnectionsPage />} />
          <Route path="keys" element={<KeyConfigPage />} />
          <Route path="people" element={<PeoplePage />} />
          <Route path="control" element={<ControlPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="community" element={<CommunityPage />} />
          <Route path="pricing" element={<PricingPage />} />
          <Route path="enterprise" element={<EnterprisePage />} />
          <Route path="docs" element={<DocsPage />} />
          <Route path="project/:projectId" element={<ProjectPage />} />
          <Route path="project/:projectId/workspace" element={<AgentWorkspacePage />} />
          <Route path="project/:projectId/memory" element={<MemoryPage />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
