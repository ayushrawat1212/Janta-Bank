// frontend/components/Employee/EmpTransaction/index.jsx
import EmployeeLayout from "../../Layout/Employeelayout";
import NewTransaction from "../../Shared/NewTransaction";
import TransactionTable from "../../Shared/TransactionTable";
import useSWR from "swr";
import { fetchData } from "../../../modules/modules";

const EmpTransaction = () => {
  const userInfo = JSON.parse(sessionStorage.getItem("userInfo") || "null");
  const branch = userInfo?.branch;

  const { data: summary } = useSWR(
    branch ? `/api/transaction/summary?branch=${encodeURIComponent(branch)}` : null,
    fetchData,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      refreshInterval: 1200000,
    }
  );

  return (
    <EmployeeLayout>
      <NewTransaction />
      <TransactionTable query={{ branch }} />
    </EmployeeLayout>
  );
};

export default EmpTransaction;
