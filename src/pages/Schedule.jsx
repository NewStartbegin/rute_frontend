import { authService } from '../services/authService';
import UserSchedule from '../components/user/UserSchedule';
import AdminSchedule from '../components/admin/AdminSchedule';

export default function Schedule() {
  const isAdmin = authService.isAdmin();

  return isAdmin ? <AdminSchedule /> : <UserSchedule />;
}