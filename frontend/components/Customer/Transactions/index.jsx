//frontend/components/Customer/Transactions/index.jsx
import Customerlayout from "../../Layout/Customerlayout";
import TransactionTable from "../../Shared/TransactionTable";

const CustomerTransactions = () => {

 //get userInfo from sessionStorage
  const userInfo = JSON.parse(sessionStorage.getItem("userInfo"));

  return (
    <Customerlayout>
     <TransactionTable query={{
      accountNo:userInfo?.accountNo,
      branch:userInfo?.branch,
      isCustomer: true
     }}/>
    </Customerlayout>
  );
};

export default CustomerTransactions;
