import { authService } from '../services/authService';
import UserNotifications from './user/UserNotifications';
import AdminNotifications from './admin/AdminNotifications';

export default function Notifications() {
  const isAdmin = authService.isAdmin();

  return isAdmin
    ? <AdminNotifications />
    : <UserNotifications />;
}