import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/layout/Navbar';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import DashboardPage from './pages/DashboardPage';
import EventsPage from './pages/EventsPage';
import EventDetailPage from './pages/EventDetailPage';
import CreateEventPage from './pages/CreateEventPage';
import EditEventPage from './pages/EditEventPage';
import MyEventsPage from './pages/MyEventsPage';
import BuddyRequestsPage from './pages/BuddyRequestsPage';
import MyBuddiesPage from './pages/MyBuddiesPage';
import ChatPage from './pages/ChatPage';
import GroupChatPage from './pages/GroupChatPage';
import ProfilePage from './pages/ProfilePage';
import UserProfilePage from './pages/UserProfilePage';
import AdminPage from './pages/AdminPage';

const PrivateRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
};

// Chat page has no navbar (full screen)
function ChatLayout() {
  return (
    <Routes>
      <Route path="/chat/:roomId" element={<PrivateRoute><ChatPage /></PrivateRoute>} />
    </Routes>
  );
}

function AppLayout() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const isChatPage = pathname.startsWith('/chat/');

  return (
    <SocketProvider>
      <ToastProvider>
        {!isChatPage && <Navbar />}
        <Routes>
          {/* Public */}
          <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginPage />} />
          <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <RegisterPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* Private */}
          <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
          <Route path="/events" element={<PrivateRoute><EventsPage /></PrivateRoute>} />
          <Route path="/events/create" element={<PrivateRoute><CreateEventPage /></PrivateRoute>} />
          <Route path="/events/my-events" element={<PrivateRoute><MyEventsPage /></PrivateRoute>} />
          <Route path="/events/:id/edit" element={<PrivateRoute><EditEventPage /></PrivateRoute>} />
          <Route path="/events/:id" element={<PrivateRoute><EventDetailPage /></PrivateRoute>} />
          <Route path="/buddy-requests" element={<PrivateRoute><BuddyRequestsPage /></PrivateRoute>} />
          <Route path="/my-buddies" element={<PrivateRoute><MyBuddiesPage /></PrivateRoute>} />
          <Route path="/chat/:roomId" element={<PrivateRoute><ChatPage /></PrivateRoute>} />
          <Route path="/group-chat/:eventId" element={<PrivateRoute><GroupChatPage /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
          <Route path="/users/:id" element={<PrivateRoute><UserProfilePage /></PrivateRoute>} />
          <Route path="/admin" element={<PrivateRoute><AdminPage /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes>
      </ToastProvider>
    </SocketProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <AppLayout />
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}






