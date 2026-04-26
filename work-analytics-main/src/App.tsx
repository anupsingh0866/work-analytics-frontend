import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router';
import { Toaster } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from './components/ui/avatar';
import { NotificationCenter } from './components/NotificationCenter';
import { ThemeProvider } from './context/ThemeContext';
import { SplashScreen } from './pages/SplashScreen';
import { LoginScreen } from './pages/LoginScreen';
import { SignupScreen } from './pages/SignupScreen';
import { OTPVerificationScreen } from './pages/OTPVerificationScreen';
import { ForgotPasswordScreen } from './pages/ForgotPasswordScreen';
import { DashboardScreen } from './pages/DashboardScreen';
import { ProjectsScreen } from './pages/ProjectsScreen';
import { ProjectDetailScreen } from './pages/ProjectDetailScreen';
import { TaskListScreen } from './pages/TaskListScreen';
import { CreateTaskScreen } from './pages/CreateTaskScreen';
import { TaskDetailScreen } from './pages/TaskDetailScreen';
import { TeamScreen } from './pages/TeamScreen';
import { TeamDetailScreen } from './pages/TeamDetailScreen';
import { ProfileScreen } from './pages/ProfileScreen';
import { EditProfileScreen } from './pages/EditProfileScreen';
import { SettingsScreen } from './pages/SettingsScreen';
import { UserManagementScreen } from './pages/UserManagementScreen';
import { BottomNav } from './components/BottomNav';

import { useProfile } from './api';

function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { data: profile } = useProfile();

  // Screens where bottom nav should be shown
  const showBottomNav = ['/dashboard', '/projects', '/team', '/profile', '/users', '/tasks'].includes(location.pathname);

  const userName = profile?.name || 'User';
  const userInitials = (profile?.name?.[0] || 'U') + (profile?.name?.split(' ')?.[1]?.[0] || '');

  return (
    <div className="flex h-screen w-full bg-gray-50 dark:bg-[#0a0a0f] text-gray-900 dark:text-white overflow-hidden">
      {showBottomNav && <BottomNav />}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {showBottomNav && (
          <header className="w-full bg-white/90 dark:bg-[#1a1a24]/90 backdrop-blur-xl border-b border-gray-200 dark:border-[#2a2a3e] px-8 py-4 flex items-center justify-between shrink-0 z-40">
            <div className="flex items-center gap-4">
              <Avatar className="w-10 h-10 border-2 border-purple-500">
                <AvatarImage src={profile?.avatar || ''} />
                <AvatarFallback className="bg-gradient-to-br from-purple-500 to-purple-700 text-white">{userInitials}</AvatarFallback>
              </Avatar>
              <div className="flex items-center gap-2">
                <span className="text-gray-500 dark:text-gray-400 text-sm">Good Evening 👋</span>
                <span className="text-gray-900 dark:text-white font-semibold">{userName}</span>
              </div>
            </div>
            <NotificationCenter />
          </header>
        )}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: 'var(--toast-bg, #1e1e2e)',
              color: 'var(--toast-color, #fff)',
              border: '1px solid var(--toast-border, #2a2a3e)',
            },
          }}
        />
        <Layout>
          <Routes>
            <Route path="/" element={<SplashScreen />} />
            <Route path="/login" element={<LoginScreen />} />
            <Route path="/signup" element={<SignupScreen />} />
            <Route path="/otp-verification" element={<OTPVerificationScreen />} />
            <Route path="/forgot-password" element={<ForgotPasswordScreen />} />
            <Route path="/dashboard" element={<DashboardScreen />} />
            <Route path="/projects" element={<ProjectsScreen />} />
            <Route path="/project/:id" element={<ProjectDetailScreen />} />
            <Route path="/tasks" element={<TaskListScreen />} />
            <Route path="/create-task" element={<CreateTaskScreen />} />
            <Route path="/task/:id" element={<TaskDetailScreen />} />
            <Route path="/team" element={<TeamScreen />} />
            <Route path="/team/:id" element={<TeamDetailScreen />} />
            <Route path="/profile" element={<ProfileScreen />} />
            <Route path="/edit-profile" element={<EditProfileScreen />} />
            <Route path="/settings" element={<SettingsScreen />} />
            <Route path="/users" element={<UserManagementScreen />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </ThemeProvider>
  );
}
