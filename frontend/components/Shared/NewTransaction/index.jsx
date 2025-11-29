// frontend/components/Shared/NewTransaction/index.jsx
import React, { useState } from "react";
import {
  Card,
  Input,
  Form,
  Select,
  Button,
  Empty,
  Image,
  message,
  InputNumber,
} from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { http, trimData } from "../../../modules/modules";
import Cookies from "universal-cookie";
const cookies = new Cookies();

const { Item } = Form;

const NewTransaction = () => {
  const token = cookies.get("authToken");
  const userInfo = JSON.parse(sessionStorage.getItem("userInfo") || "null");

  const [transactionForm] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const [accountNo, setAccountNo] = useState("");
  const [accountDetail, setAccountDetail] = useState(null);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const searchByAccountNo = async () => {
    try {
      if (!accountNo.trim()) return messageApi.warning("Please enter an account number");
      if (!userInfo?.branch) return messageApi.error("Missing branch info");

      setLoadingSearch(true);

      const httpReq = http(token);
      const { data } = await httpReq.post("/api/find-by-account", {
        accountNo: accountNo.trim(),
        branch: userInfo.branch,
      });

      if (data?.data) setAccountDetail(data.data);
      else {
        messageApi.warning("No account found!");
        setAccountDetail(null);
      }
    } catch (error) {
      messageApi.error("Unable to fetch account");
      setAccountDetail(null);
    } finally {
      setLoadingSearch(false);
    }
  };

  const onFinish = async (values) => {
    if (!accountDetail) return messageApi.warning("Search an account first!");

    try {
      const httpReq = http(token);
      const finalObj = trimData(values);

      let balance = Number(accountDetail.finalBalance || 0);
      const amount = Number(finalObj.transactionAmount || 0);

      if (finalObj.transactionType === "cr") balance += amount;
      else balance -= amount;

      finalObj.currentBalance = accountDetail.finalBalance;
      finalObj.customerId = accountDetail._id;
      finalObj.accountNo = accountDetail.accountNo;
      finalObj.branch = userInfo.branch;
      finalObj.key = `${accountDetail.accountNo}-${Date.now()}`;
      finalObj.createdBy = userInfo?.email;

      setSubmitting(true);

      // ✅ FIXED: Added token
      await httpReq.post("/api/transaction", finalObj);
      await httpReq.put(`/api/customers/${accountDetail._id}`, {
        finalBalance: balance,
      });

      messageApi.success("Transaction successful!");
      transactionForm.resetFields();
      setAccountDetail({ ...accountDetail, finalBalance: balance });

    } catch (err) {
      messageApi.error("Unable to process transaction");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {contextHolder}
      <Card
        title="New Transaction"
        extra={
          <Input
            value={accountNo}
            onChange={(e) => setAccountNo(e.target.value)}
            placeholder="Enter account number"
            onPressEnter={searchByAccountNo}
            addonAfter={<SearchOutlined onClick={searchByAccountNo} style={{ cursor: "pointer" }} />}
          />
        }
      >
        {accountDetail ? (
          <div>
            <div className="flex items-center gap-4">
              <Image
                src={`${import.meta.env.VITE_BASEURL}/${accountDetail.customerProfile}`}
                width={120}
                height={120}
                className="rounded-full object-cover"
              />
              <Image
                src={`${import.meta.env.VITE_BASEURL}/${accountDetail.signature}`}
                width={120}
                height={120}
                className="rounded-full object-cover"
              />
            </div>

            <div className="mt-5 grid md:grid-cols-3 gap-8">
              <div className="mt-3 flex flex-col gap-3">
                <div className="flex justify-between"><b>Name:</b> <b>{accountDetail.fullname}</b></div>
                <div className="flex justify-between"><b>Mobile:</b> <b>{accountDetail.mobile}</b></div>
                <div className="flex justify-between"><b>Balance:</b> <b>{accountDetail.finalBalance}</b></div>
                <div className="flex justify-between"><b>DOB:</b> <b>{accountDetail.dob}</b></div>
                <div className="flex justify-between"><b>Currency:</b> <b>{accountDetail.currency}</b></div>
              </div>

              <div></div>

              <Form form={transactionForm} onFinish={onFinish} layout="vertical">
                <div className="grid md:grid-cols-2 gap-x-3">
                  <Item
                    label="Transaction Type"
                    name="transactionType"
                    rules={[{ required: true, message: "Select a type" }]}
                  >
                    <Select
                      placeholder="Transaction Type"
                      options={[
                        { value: "cr", label: "Credit" },
                        { value: "dr", label: "Debit" },
                      ]}
                    />
                  </Item>

                  <Item label="Amount" name="transactionAmount" rules={[{ required: true }]}>
                    <InputNumber min={1} style={{ width: "100%" }} />
                  </Item>
                </div>

                <Item label="Reference" name="reference">
                  <Input.TextArea rows={3} />
                </Item>

                <Item>
                  <Button
                    htmlType="submit"
                    type="primary"
                    className="!w-full"
                    loading={submitting}
                  >
                    Submit
                  </Button>
                </Item>
              </Form>
            </div>
          </div>
        ) : (<Empty />)}
      </Card>
    </div>
  );
};

export default NewTransaction;
