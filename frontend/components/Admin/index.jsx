// frontend/components/Admin/index.jsx
import Adminlayout from "../Layout/Adminlayout";
import Dashboard from "../Shared/Dashboard";
import useSWR from "swr";
import { fetchData } from "../../modules/modules";

const AdminDashboard = () => {
  const userInfo = JSON.parse(sessionStorage.getItem("userInfo") || "null");
  const branch = userInfo?.branch;

  const { data: summary, error } = useSWR(
    branch ? `/api/transaction/summary?branch=${encodeURIComponent(branch)}` : null,
    fetchData,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      refreshInterval: 1200000,
    }
  );

  return (
    <Adminlayout>
      <Dashboard data={summary?.data} />
    </Adminlayout>
  );
};

export default AdminDashboard;
