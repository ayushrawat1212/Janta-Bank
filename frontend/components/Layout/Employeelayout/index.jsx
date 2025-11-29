import React, { useState } from "react";
import {
  BranchesOutlined,
  DashboardOutlined,
  DollarCircleOutlined,
  GiftOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  LogoutOutlined,
  AccountBookOutlined,
} from "@ant-design/icons";
import { Button, Layout, Menu, theme } from "antd";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Cookies from "universal-cookie";

const cookies = new Cookies();
const { Header, Sider, Content } = Layout;

const Employeelayout = ({ children }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // logout logic
  const logoutFunc = () => {
    sessionStorage.removeItem("userInfo");
    cookies.remove("authToken", { path: "/" });
    navigate("/");
  };

  // menu items — employee-facing
  const items = [
    {
      key: "/employee",
      icon: <DashboardOutlined />,
      label: <Link to="/employee">Dashboard</Link>,
    },
    {
      key: "/employee/new-account",
      icon: <AccountBookOutlined />,
      label: <Link to="/employee/new-account">New Account</Link>,
    },
    {
      key: "/employee/new-transaction",
      icon: <BranchesOutlined />,
      label: <Link to="/employee/new-transaction">New Transaction</Link>,
    },
    {
      key: "/employee/logout",
      icon: <LogoutOutlined />,
      label: (
        <Button
          type="text"
          className="!text-gray-300 !font-semibold"
          onClick={logoutFunc}
        >
          Logout
        </Button>
      ),
    },
    {
      key: "/employee/branding",
      icon: <GiftOutlined />,
      label: <Link to="/employee/branding">Branding</Link>,
    },
    {
      key: "/employee/branch",
      icon: <BranchesOutlined />,
      label: <Link to="/employee/branch">Branch</Link>,
    },
    {
      key: "/employee/currency",
      icon: <DollarCircleOutlined />,
      label: <Link to="/employee/currency">Currency</Link>,
    },
    {
      key: "/employee/new-employee",
      icon: <UserOutlined />,
      label: <Link to="/employee/new-employee">New Employee</Link>,
    },
  ];

  const [collapsed, setCollapsed] = useState(false);

  // Ant Design theme token
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  return (
    <Layout className="!min-h-screen">
      <Sider trigger={null} collapsible collapsed={collapsed}>
        <div className="demo-logo-vertical" />
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[pathname]}
          items={items}
        />
      </Sider>

      <Layout>
        <Header style={{ padding: 0, background: colorBgContainer }}>
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed((c) => !c)}
            style={{
              fontSize: "16px",
              width: 64,
              height: 64,
            }}
          />
        </Header>

        <Content
          style={{
            margin: "24px 16px",
            padding: 24,
            minHeight: 280,
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};

export default Employeelayout;
