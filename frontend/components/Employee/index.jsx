import Employeelayout from "../Layout/Employeelayout";
import Dashboard from "../Shared/Dashboard";
import useSWR from "swr";
import { fetchData } from "../../modules/modules";

const EmployeeDashboard = () => {
  const userInfo = JSON.parse(sessionStorage.getItem("userInfo") || "null");
  const branch = userInfo?.branch;

  const { data: summary } = useSWR(
    branch ? `/api/transaction/summary?branch=${encodeURIComponent(branch)}` : null,
    fetchData
  );

  return (
    <Employeelayout>
      <Dashboard data={summary?.data} />
    </Employeelayout>
  );
};

export default EmployeeDashboard;
