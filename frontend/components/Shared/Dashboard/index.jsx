// frontend/components/Shared/Dashboard/index.jsx
import React from "react";
import { Card, Button, Divider } from "antd";
import { BarChartOutlined, PlusOutlined, MinusOutlined, DollarOutlined } from "@ant-design/icons";

const Dashboard = ({ data }) => (
  <div className="grid md:grid-cols-4 gap-6">
    <Card className="shadow">
      <div className="flex justify-around items-center">
        <div className="flex items-center flex-col gap-y-2">
          <Button type="primary" icon={<BarChartOutlined />} size="large" shape="circle" className="bg-rose-600" />
          <h1 className="text-xl font-semibold text-rose-600">Transactions</h1>
        </div>
        <Divider type="vertical" className="h-24" />
        <div>
          <h1 className="text-3xl font-bold text-rose-400">{data?.totalTransactions || 0} T</h1>
        </div>
      </div>
    </Card>

    <Card className="shadow">
      <div className="flex justify-around items-center">
        <div className="flex items-center flex-col gap-y-2">
          <Button type="primary" icon={<PlusOutlined />} size="large" shape="circle" className="bg-green-600" />
          <h1 className="text-xl font-semibold text-green-600">Credits</h1>
        </div>
        <Divider type="vertical" className="h-24" />
        <div>
          <h1 className="text-3xl font-bold text-green-400">{data?.totalCredit || 0}</h1>
        </div>
      </div>
    </Card>

    <Card className="shadow">
      <div className="flex justify-around items-center">
        <div className="flex items-center flex-col gap-y-2">
          <Button type="primary" icon={<MinusOutlined />} size="large" shape="circle" className="bg-orange-600" />
          <h1 className="text-xl font-semibold text-orange-600">Debits</h1>
        </div>
        <Divider type="vertical" className="h-24" />
        <div>
          <h1 className="text-3xl font-bold text-orange-400">{data?.totalDebit || 0}</h1>
        </div>
      </div>
    </Card>

    <Card className="shadow">
      <div className="flex justify-around items-center">
        <div className="flex items-center flex-col gap-y-2">
          <Button type="primary" icon={<DollarOutlined />} size="large" shape="circle" className="bg-blue-600" />
          <h1 className="text-xl font-semibold text-blue-600">Balance</h1>
        </div>
        <Divider type="vertical" className="h-24" />
        <div>
          <h1 className="text-3xl font-bold text-blue-400">{data?.balance || 0}</h1>
        </div>
      </div>
    </Card>
  </div>
);

export default Dashboard;
