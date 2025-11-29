//frontend/components/Home/Login/index.jsx
import React from "react";
import { LockOutlined, UserOutlined } from "@ant-design/icons";
import { Card, Form, Input, Button, message } from "antd";
import { trimData, http } from "../../../modules/modules";
import Cookies from "universal-cookie";
import { useNavigate } from "react-router-dom";

const { Item } = Form;

const Login = () => {
  const cookies = new Cookies();
  const expires = new Date();
  expires.setDate(expires.getDate() + 3);

  const navigate = useNavigate();

  const [messageApi, context] = message.useMessage();

  const onFinish = async (values) => {
  try {
    const finalObj = trimData(values);
    const httpReq = http();
    const { data } = await httpReq.post("/api/login", finalObj);

    if (!data) {
      messageApi.error("Invalid server response");
      return;
    }

    if (data?.isLoged && data?.userType) {
      const { token, userType, user } = data;

      // 1️⃣ Save token in cookie (already there)
      cookies.set("authToken", token, {
        path: "/",
        expires,
      });

      // 2️⃣ Also save token in localStorage (for http())
      localStorage.setItem("authToken", token);

      // 3️⃣ Save user info for dashboards (branch, email, accountNo, etc.)
      sessionStorage.setItem("userInfo", JSON.stringify(user));

      messageApi.success("Login successful");

      // redirect based on userType
      if (userType === "admin") navigate("/admin");
      else if (userType === "employee") navigate("/employee");
      else if (userType === "customer") navigate("/customer");
      else navigate("/");

      return;
    }

    messageApi.warning(data?.message || "Wrong credentials !");
  } catch (err) {
    const errMsg = err?.response?.data?.message || "Login failed";
    messageApi.error(errMsg);
  }
};


  return (
    <div className="flex">
      {context}
      {/* left image on md+ screens */}
      <div className="w-full md:w-1/2 hidden md:flex items-center justify-center">
        <img src="/bank-img.jpg" alt="Bank" className="w-4/5 object-contain" />
      </div>

      {/* form panel */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6 bg-white">
        <Card className="w-full max-w-sm shadow-xl">
          <h2 className="text-2xl font-semibold text-center mb-6">Bank Login</h2>

          <Form name="login" onFinish={onFinish} layout="vertical">
            <Item
              name="email"
              label="Username"
              rules={[
                { required: true, message: "Please enter your email" },
                { type: "email", message: "Please enter a valid email" },
              ]}
            >
              <Input prefix={<UserOutlined />} placeholder="Enter your Username" />
            </Item>

            <Item
              name="password"
              label="Password"
              rules={[{ required: true, message: "Please enter your password" }]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="Enter your Password" />
            </Item>

            <Item>
              <Button
                type="text"
                htmlType="submit"
                block
                className="!bg-blue-500 !text-white !font-bold"
              >
                Login
              </Button>
            </Item>
          </Form>
        </Card>
      </div>
    </div>
  );
};

export default Login;
