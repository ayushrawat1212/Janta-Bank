import React, { useEffect, useState } from "react";
import {
  Card,
  Form,
  Input,  // ✅ ADDED
  Button,
  Table,
  Popconfirm,
  message,
  Select,
} from "antd";
import Adminlayout from "../../Layout/Adminlayout";
import {
  EditOutlined,
  EyeInvisibleOutlined,
  DeleteOutlined,
  EyeOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import axios from "axios";
import swal from "sweetalert";
import useSWR from "swr";
import { http, trimData, uploadFile } from "../../../modules/modules";
import Cookies from "universal-cookie";
const cookies = new Cookies();

axios.defaults.baseURL = import.meta.env.VITE_BASEURL;

const { Item } = Form;

const NewEmployee = () => {
  const token = cookies.get("authToken");
  const [empForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [allEmployee, setAllEmployee] = useState([]);
  const [finalEmployee, setFinalEmployee] = useState([]);
  const [allBranch, setAllBranch] = useState([]);
  const [edit, setEdit] = useState(null);
  const [no, setNo] = useState(0);

  const httpReq = http(token); // ✔ Token applied to axios

  const { data: branchesData } = useSWR(
    "/api/branch",
    (url) => axios.get(url).then((r) => r.data),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      refreshInterval: 1200000,
    }
  );

  useEffect(() => {
    if (branchesData?.data) {
      setAllBranch(
        branchesData.data.map((item) => ({
          label: item.branchName,
          value: item.branchName,
          key: item._id,
        }))
      );
    }
  }, [branchesData]);

  const fetchUsers = async () => {
    try {
      const { data } = await httpReq.get("/api/users"); // ✅ FIXED
      const rawList = data?.data || [];
      const list = rawList.filter((item) => item.userType !== "customer");
      setAllEmployee(list);
      setFinalEmployee(list);
    } catch (err) {
      console.error("Fetch employees error:", err);
      message.error("Unable to fetch employees");
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [no]);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const finalObj = trimData(values);
      finalObj.profile = profileImage || "bankImages/dummy.jpg";
      finalObj.key = finalObj.email;
      finalObj.userType = "employee";

      await httpReq.post(`/api/users`, finalObj);

      try {
        await axios.post(`/api/send-email`, {
          email: values.email,
          password: values.password,
        });
        swal("Success", "Employee created & Email sent!", "success");
      } catch (emailErr) {
        console.error("Email failed:", emailErr);
        swal(
          "Warning",
          "Employee created, but email sending failed.",
          "warning"
        );
      }

      empForm.resetFields();
      setProfileImage(null);
      setNo((n) => n + 1);
      fetchUsers();
    } catch (err) {
      console.error("MAIN ERROR:", err);
      if (err?.response?.data?.error?.code === 11000) {
        empForm.setFields([
          { name: "email", errors: ["Email already exists"] },
        ]);
      } else {
        swal("Error", err?.response?.data?.message || "Something went wrong", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  const updateIsActive = async (id, isActive) => {
    try {
      const obj = { isActive: !isActive };
      await httpReq.put(`/api/users/${id}`, obj);

      swal("Success", "Record updated successfully!", "success");
      setNo((n) => n + 1);
      fetchUsers();
    } catch (err) {
      console.error("UPDATE isActive ERROR:", err);
      swal("Error", "Unable to update status!", "error");
    }
  };

  const onEditUser = (obj) => {
    setEdit(obj);
    setProfileImage(obj.profile || null);
    empForm.setFieldsValue({
      branch: obj.branch,
      fullname: obj.fullname,
      mobile: obj.mobile,
      email: obj.email,
      address: obj.address,
    });
  };

  const onUpdate = async (values) => {
    if (!edit) return;
    try {
      setLoading(true);
      let finalObj = trimData(values);
      delete finalObj.password;
      if (profileImage) finalObj.profile = profileImage;

      await httpReq.put(`/api/users/${edit._id}`, finalObj);

      message.success("Employee updated successfully!");
      empForm.resetFields();
      setEdit(null);
      setProfileImage(null);
      setNo((n) => n + 1);
      fetchUsers();
    } catch (err) {
      console.error("UPDATE ERROR:", err);
      message.error("Unable to update employee!");
    } finally {
      setLoading(false);
    }
  };

  const onDeleteUser = async (id) => {
    try {
      await httpReq.delete(`/api/users/${id}`);
      swal("Success", "Employee deleted successfully!", "success");
      setNo((n) => n + 1);
      fetchUsers();
    } catch (err) {
      console.error("DELETE ERROR:", err);
      swal("Error", "Unable to delete user!", "error");
    }
  };

  const handleUpload = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  const folderName = "employeePhoto";

  try {
    const result = await uploadFile(file, folderName);

    // try several common keys: filePath, path, file, url
    const imgPath =
      result.filePath ||
      result.path ||
      result.file ||
      result.url ||
      "";

    if (!imgPath) {
      console.error("Upload response:", result);
      message.error("Upload failed: no file path returned");
      return;
    }

    setProfileImage(imgPath);
    message.success("Image uploaded!");
  } catch (err) {
    console.error("UPLOAD ERROR:", err);
    message.error("Upload failed!");
  }
};


  const onSearch = (e) => {
    const value = e.target.value.toLowerCase();
    if (!value) return setAllEmployee(finalEmployee);

    setAllEmployee(
      finalEmployee.filter((emp) => {
        return (
          emp.fullname?.toLowerCase().includes(value) ||
          emp.email?.toLowerCase().includes(value) ||
          emp.userType?.toLowerCase().includes(value) ||
          emp.branch?.toLowerCase().includes(value) ||
          emp.mobile?.toLowerCase().includes(value) ||
          emp.address?.toLowerCase().includes(value)
        );
      })
    );
  };

  const getImageSrc = (profile) => {
    if (!profile) return null;
    if (profile.startsWith("http")) return profile;
    return `${axios.defaults.baseURL}/${profile}`;
  };

  const columns = [
    {
      title: "Profile",
      key: "profile",
      render: (_, record) => {
        const src = getImageSrc(record.profile);
        return src ? (
          <img
            src={src}
            width={40}
            height={40}
            className="rounded-full object-cover"
            alt="profile"
          />
        ) : (
          "No Img"
        );
      },
    },
    {
      title: "User type",
      dataIndex: "userType",
      key: "userType",
    },
    { title: "Branch", dataIndex: "branch", key: "branch" },
    { title: "Fullname", dataIndex: "fullname", key: "fullname" },
    { title: "Email", dataIndex: "email", key: "email" },
    { title: "Mobile", dataIndex: "mobile", key: "mobile" },
    { title: "Address", dataIndex: "address", key: "address" },
    {
      title: "Action",
      key: "action",
      render: (_, obj) => (
        <div className="flex gap-1">
          <Popconfirm
            title="Are you sure?"
            onConfirm={() => updateIsActive(obj._id, obj.isActive)}
          >
            <Button
              type="text"
              icon={obj.isActive ? <EyeOutlined /> : <EyeInvisibleOutlined />}
            />
          </Popconfirm>

          <Popconfirm
            title="Delete user?"
            onConfirm={() => onDeleteUser(obj._id)}
          >
            <Button type="text" icon={<DeleteOutlined />} />
          </Popconfirm>

          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => onEditUser(obj)}
          />
        </div>
      ),
    },
  ];

  return (
    <Adminlayout>
      <div className="grid md:grid-cols-3 gap-3">
        <Card title={edit ? "Edit Employee" : "Add New Employee"}>
          <Form
            form={empForm}
            layout="vertical"
            onFinish={edit ? onUpdate : onFinish}
          >
            <Item name="branch" label="Branch" rules={[{ required: true }]}>
              <Select placeholder="Select Branch" options={allBranch} />
            </Item>

            <Item label="Profile">
              <input type="file" accept="image/*" onChange={handleUpload} />
            </Item>

            <div className="grid md:grid-cols-2 gap-x-2">
              <Item name="fullname" label="Fullname" rules={[{ required: true }]}>
                <Input />
              </Item>
              <Item name="mobile" label="Mobile" rules={[{ required: true }]}>
                <Input type="number" />
              </Item>
              <Item name="email" label="Email" rules={[{ required: true, type: "email" }]}>
                <Input disabled={!!edit} />
              </Item>
              <Item name="password" label="Password" rules={[{ required: !edit }]}>
                <Input disabled={!!edit} />
              </Item>
            </div>

            <Item name="address" label="Address">
              <Input.TextArea />
            </Item>

            <Item>
              <Button loading={loading} type="primary" htmlType="submit" className="!w-full">
                {edit ? "Update" : "Submit"}
              </Button>
            </Item>
          </Form>
        </Card>

        <Card
          className="md:col-span-2"
          title="Employee List"
          extra={
            <Input placeholder="Search here..." prefix={<SearchOutlined />} onChange={onSearch} />
          }
        >
          <Table
            rowKey="_id"
            columns={columns}
            dataSource={allEmployee}
            scroll={{ x: "max-content" }}
          />
        </Card>
      </div>
    </Adminlayout>
  );
};

export default NewEmployee;
