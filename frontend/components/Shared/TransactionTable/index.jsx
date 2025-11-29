import React, { useEffect, useState } from "react";
import { DatePicker, Table, Card, Button, Form, Input } from "antd";
import { DownloadOutlined, PrinterOutlined } from "@ant-design/icons";
import {
  formatDate,
  http,
  downloadTransactions,
  printBankTransactions,
  trimData,
} from "../../../modules/modules";
import Cookies from "universal-cookie";

const cookies = new Cookies();

const { Item } = Form;

const TransactionTable = ({ query = {} }) => {
  const token = cookies.get("authToken");
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 });
  const [branch, setBranch] = useState(query.branch || "");

  const fetchTransactions = async (params = {}) => {
    const searchParams = new URLSearchParams({
      page: params.current || 1,
      pageSize: params.pageSize || 10,
      ...(branch && { branch }),
    });

    try {
      const httpReq = http(token);
      const res = await httpReq.get(
        `/api/transaction/pagination?${searchParams.toString()}`
      );
      setData(res.data.data);
      setTotal(res.data.total);
      setPagination({ current: res.data.page, pageSize: res.data.pageSize });
    } catch (err) {
      console.error("Transaction fetch failed", err);
    }
  };

  useEffect(() => {
    fetchTransactions(pagination);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [branch]);

  const onFinish = async (values) => {
    try {
      values.branch = query.branch;
      if (query.isCustomer) values.accountNo = query.accountNo;
      const httpReq = http();
      const obj = trimData(values);
      const { data } = await httpReq.post(`/api/transaction/filter`, obj);
      setData(data);
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="p-4">
      <Card className="!mb-2">
        <div className="flex justify-between items-center">
          <Form className="flex gap-3" onFinish={onFinish}>
            <Item
              label="From"
              name="fromDate"
              rules={[{ required: true, message: "Please select From date" }]}
            >
              <DatePicker />
            </Item>
            <Item
              label="To"
              name="toDate"
              rules={[{ required: true, message: "Please select To date" }]}
            >
              <DatePicker />
            </Item>

            {!query.isCustomer && (
              <Item label="Account" name="accountNo">
                <Input placeholder="Account No" />
              </Item>
            )}

            <Item>
              <Button
                type="text"
                htmlType="submit"
                className="!font-semibold !text-white !bg-blue-500"
              >
                Fetch Transactions
              </Button>
            </Item>
          </Form>

          <div className="flex gap-3">
            <Button
              type="text"
              shape="circle"
              icon={<DownloadOutlined />}
              className="!font-semibold !text-white !bg-blue-500"
              onClick={() => downloadTransactions(data)}
            />
            <Button
              type="text"
              shape="circle"
              icon={<PrinterOutlined />}
              className="!font-semibold !text-white !bg-blue-500"
              onClick={() => printBankTransactions(data)}
            />
          </div>
        </div>
      </Card>

      <Table
        columns={[
          { title: "Account No", dataIndex: "accountNo" },
          { title: "Branch", dataIndex: "branch" },
          { title: "Type", dataIndex: "transactionType" },
          { title: "Amount", dataIndex: "transactionAmount" },
          { title: "Date", dataIndex: "createdAt", render: formatDate },
        ]}
        rowKey="_id"
        dataSource={data}
        pagination={pagination}
        onChange={(p) => fetchTransactions(p)}
      />
    </div>
  );
};

export default TransactionTable;
