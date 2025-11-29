import Customerlayout from "../Layout/Customerlayout";
import Dashboard from "../Shared/Dashboard";
import useSWR from "swr";
import { fetchData } from "../../modules/modules";

const CustomerDashboard = () => {
  const userInfo = JSON.parse(sessionStorage.getItem("userInfo") || "null");
  const accountNo = userInfo?.accountNo;

  const { data: summary } = useSWR(
    accountNo ? `/api/transaction/summary?accountNo=${accountNo}` : null,
    fetchData
  );

  return (
    <Customerlayout>
      <Dashboard data={summary?.data} />
    </Customerlayout>
  );
};

export default CustomerDashboard;
