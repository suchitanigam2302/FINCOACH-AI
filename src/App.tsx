import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { isAuthenticated } from '@/utils/auth';

// Import components
import Login from '@/components/Auth/Login';
import WorkProfile from '@/components/Onboarding/WorkProfile';
import GoalsWorries from '@/components/Onboarding/GoalsWorries';
import Dashboard from '@/components/Dashboard/Dashboard';
import TransactionManager from '@/components/Transactions/TransactionManager';
import ChatInterface from '@/components/Chat/ChatInterface';
import NotFound from '@/pages/NotFound';

const queryClient = new QueryClient();

// Protected Route component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  return isAuthenticated() ? <>{children}</> : <Navigate to="/login" />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route 
            path="/onboarding/work" 
            element={
              <ProtectedRoute>
                <WorkProfile />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/onboarding/goals" 
            element={
              <ProtectedRoute>
                <GoalsWorries />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/transactions" 
            element={
              <ProtectedRoute>
                <TransactionManager />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/chat" 
            element={
              <ProtectedRoute>
                <ChatInterface />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/" 
            element={
              isAuthenticated() ? <Navigate to="/dashboard" /> : <Navigate to="/login" />
            } 
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;