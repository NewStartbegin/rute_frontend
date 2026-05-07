import { authService } from '../services/authService';
import UserReportForm from "../components/user/UserReportForm";
import AdminReportTable from "../components/admin/AdminReportTable";

export default function Report() {
  const isAdmin = authService.isAdmin();

  return isAdmin ? <AdminReportTable /> : <UserReportForm />;
}