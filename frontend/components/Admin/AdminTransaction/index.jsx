// frontend/components/Admin/AdminTransaction/index.jsx
import Adminlayout from "../../Layout/Adminlayout";
import NewTransaction from "../../Shared/NewTransaction";
import TransactionTable from "../../Shared/TransactionTable";
const AdminTransaction = () => {
  //get userInfo from sessionStorage
  const userInfo = JSON.parse(sessionStorage.getItem("userInfo"));
  
  return (
    <Adminlayout>
      <NewTransaction />
    </Adminlayout>
  );
};

export default AdminTransaction;
