// components/Shared/NewAccount/index.jsx
import React, { useState, useEffect } from "react";
import {
  Card,
  Input,
  Table,
  Button,
  Form,
  Modal,
  Select,
  Popconfirm,
  message,
} from "antd";
import {
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
  DownloadOutlined,
} from "@ant-design/icons";

import { http, uploadFile, trimData } from "../../../modules/modules";
import useSWR from "swr";
import swal from "sweetalert";

const { Item } = Form;

const NewAccount = () => {
  const userInfo = JSON.parse(sessionStorage.getItem("userInfo") || "null");

  const [accountForm] = Form.useForm();
  const [messageApi, context] = message.useMessage();
  const [accountModal, setAccountModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [signature, setSignature] = useState(null);
  const [document, setDocument] = useState(null);
  const [allCustomer, setAllCustomer] = useState([]);
  const [finalCustomer, setFinalCustomer] = useState([]);
  const [no, setNo] = useState(0);
  const [edit, setEdit] = useState(null);

  const getImageSrc = (file) => {
    if (!file) return null;
    if (file.startsWith("http")) return file;
    return `${import.meta.env.VITE_BASEURL}/${file}`;
  };

  const brandingFetcher = async (url) => {
    const httpReq = http();
    const { data } = await httpReq.get(url);
    return data;
  };

  const { data: brandings } = useSWR("/api/branding", brandingFetcher, {
    revalidateOnFocus: false,
  });

  const fetchUsers = async () => {
    try {
      const httpReq = http();
      const { data } = await httpReq.get("/api/customers"); // ✅ use http()
      const list = data?.data || [];
      const filtered = userInfo
        ? list.filter((item) => item.branch === userInfo.branch)
        : list;

      setAllCustomer(filtered);
      setFinalCustomer(filtered);
    } catch (err) {
      console.error("fetchUsers error:", err);
      message.error("Unable to fetch customers");
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [no]);

  const currentAccNo = Number(brandings?.data?.[0]?.bankAccountNo || 0);
  const bankAccountNo = currentAccNo + 1;
  const brandingId = brandings?.data?.[0]?._id;

  useEffect(() => {
    if (bankAccountNo) {
      accountForm.setFieldsValue({ accountNo: bankAccountNo });
    }
  }, [bankAccountNo, accountForm]);

  const onSearch = (e) => {
    const raw = (e.target.value || "").trim();
    if (!raw) return setAllCustomer(finalCustomer);

    const value = raw.toLowerCase();
    const filter = (finalCustomer || []).filter((cust) =>
      Object.values(cust).join(" ").toLowerCase().includes(value)
    );

    setAllCustomer(filter);
  };

  // ---------- FILE UPLOAD HANDLERS ----------

  const extractPath = (result) =>
    result?.filePath || result?.path || result?.file || result?.url || "";

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const res = await uploadFile(file, "customerPhoto");
      const p = extractPath(res);
      if (!p) {
        console.error("Photo upload response:", res);
        messageApi.error("Photo upload failed!");
        return;
      }
      setProfileImage(p);
      messageApi.success("Photo uploaded!");
    } catch (err) {
      console.error("PHOTO UPLOAD ERROR:", err);
      messageApi.error("Photo upload failed!");
    }
  };

  const handleSignature = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const res = await uploadFile(file, "customerSignature");
      const p = extractPath(res);
      if (!p) {
        console.error("Signature upload response:", res);
        messageApi.error("Signature upload failed!");
        return;
      }
      setSignature(p);
      messageApi.success("Signature uploaded!");
    } catch (err) {
      console.error("SIGNATURE UPLOAD ERROR:", err);
      messageApi.error("Signature upload failed!");
    }
  };

  const handleDocument = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const res = await uploadFile(file, "customerDocument");
      const p = extractPath(res);
      if (!p) {
        console.error("Document upload response:", res);
        messageApi.error("Document upload failed!");
        return;
      }
      setDocument(p);
      messageApi.success("Document uploaded!");
    } catch (err) {
      console.error("DOCUMENT UPLOAD ERROR:", err);
      messageApi.error("Document upload failed!");
    }
  };

  // ---------- FORM SUBMIT HANDLERS ----------

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const finalObj = trimData(values);

      // AntD disabled fields are not submitted → ensure accountNo is set
      finalObj.accountNo = bankAccountNo;

      finalObj.profile = profileImage || "bankImages/dummy.jpeg";
      finalObj.signature = signature || "bankImages/dummy.jpeg";
      finalObj.document = document || "bankImages/dummy.jpeg";
      finalObj.key = finalObj.email;
      finalObj.userType = "customer";
      finalObj.branch = userInfo?.branch;
      finalObj.createdBy = userInfo?.email;
      finalObj.isActive = true; // ✅ active by default
      finalObj.finalBalance = 0; // initial balance

      const httpReq = http();

      // 1) Create login user
      const userRes = await httpReq.post(`/api/users`, finalObj);
      const userDoc = userRes.data?.data;

      // attach login id to customer payload
      finalObj.customerLoginId = userDoc?._id;

      // 2) Create customer record
      await httpReq.post(`/api/customers`, finalObj);

      // 3) Update branding account number
      if (brandingId) {
        await httpReq.put(`/api/branding/${brandingId}`, { bankAccountNo });
      }

      accountForm.resetFields();
      setProfileImage(null);
      setSignature(null);
      setDocument(null);
      setAccountModal(false);
      message.success("Account created!");
      setNo((n) => n + 1); // triggers refetch
    } catch (err) {
      console.error("onFinish error:", err);
      if (err?.response?.data?.error?.code === 11000) {
        accountForm.setFields([{ name: "email", errors: ["Email exists"] }]);
      } else {
        swal("Error", "Something went wrong", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  const onUpdate = async (values) => {
    if (!edit) return;
    setLoading(true);
    try {
      const finalObj = trimData(values);
      delete finalObj.password;
      delete finalObj.email;
      delete finalObj.accountNo;

      if (profileImage) finalObj.profile = profileImage;
      if (signature) finalObj.signature = signature;
      if (document) finalObj.document = document;

      const httpReq = http();
      await httpReq.put(`/api/customers/${edit._id}`, finalObj);

      message.success("Customer updated!");
      setAccountModal(false);
      setEdit(null);
      accountForm.resetFields();
      setNo((n) => n + 1);
    } catch (err) {
      console.error("onUpdate error:", err);
      message.error("Unable to update customer!");
    } finally {
      setLoading(false);
    }
  };

  const onDeleteCustomer = async (id, loginId) => {
    try {
      const httpReq = http();
      await httpReq.delete(`/api/users/${loginId}`);
      await httpReq.delete(`/api/customers/${id}`);
      swal("Success", "Customer deleted!", "success");
      setNo((n) => n + 1);
    } catch (err) {
      console.error("onDeleteCustomer error:", err);
      swal("Error", "Unable to delete!", "error");
    }
  };

  const updateIsActive = async (id, isActive, loginId) => {
    try {
      const httpReq = http();
      await httpReq.put(`/api/users/${loginId}`, { isActive: !isActive });
      await httpReq.put(`/api/customers/${id}`, { isActive: !isActive });
      setNo((n) => n + 1);
      swal("Success", "Status updated!", "success");
    } catch (err) {
      console.error("updateIsActive error:", err);
      swal("Error", "Unable to update!", "error");
    }
  };

  const columns = [
    {
      title: "Profile",
      key: "profile",
      render: (_, record) => {
        const src = getImageSrc(record.profile);
        return src ? <img src={src} width={40} /> : "No Img";
      },
    },
    {
      title: "Signature",
      key: "signature",
      render: (_, record) => {
        const src = getImageSrc(record.signature);
        return src ? <img src={src} width={40} /> : "No Img";
      },
    },
    {
      title: "Document",
      key: "document",
      render: (_, record) => (
        <Button
          type="text"
          icon={<DownloadOutlined />}
          onClick={() => window.open(getImageSrc(record.document), "_blank")}
        />
      ),
    },
    { title: "Branch", dataIndex: "branch" },
    { title: "Account No", dataIndex: "accountNo" },
    { title: "Final Balance", dataIndex: "finalBalance" },
    { title: "Fullname", dataIndex: "fullname" },
    { title: "DOB", dataIndex: "dob" },
    { title: "Email", dataIndex: "email" },
    { title: "Mobile", dataIndex: "mobile" },
    { title: "Address", dataIndex: "address" },
    { title: "Created By", dataIndex: "createdBy" },
    {
      title: "Action",
      key: "action",
      render: (_, obj) => (
        <div className="flex gap-1">
          <Popconfirm
            title="Change status?"
            onConfirm={() =>
              updateIsActive(obj._id, obj.isActive, obj.customerLoginId)
            }
          >
            <Button
              type="text"
              icon={obj.isActive ? <EyeOutlined /> : <EyeInvisibleOutlined />}
            />
          </Popconfirm>

          <Popconfirm
            title="Delete?"
            onConfirm={() => onDeleteCustomer(obj._id, obj.customerLoginId)}
          >
            <Button type="text" icon={<DeleteOutlined />} />
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <div>
      {context}
      <Card
        title="Account List"
        extra={
          <div className="flex gap-x-3">
            <Input
              placeholder="Search"
              prefix={<SearchOutlined />}
              onChange={onSearch}
            />
            <Button
              onClick={() => setAccountModal(true)}
              className="!bg-blue-500 !text-white"
            >
              Add new account
            </Button>
          </div>
        }
      >
        <Table
          columns={columns}
          dataSource={allCustomer}
          rowKey="_id"
          scroll={{ x: "max-content" }}
        />
      </Card>

      <Modal
        open={accountModal}
        onCancel={() => {
          setAccountModal(false);
          setEdit(null);
          accountForm.resetFields();
        }}
        width={820}
        footer={null}
        title={edit ? "Edit Account" : "Open New Account"}
      >
        <Form
          form={accountForm}
          layout="vertical"
          onFinish={edit ? onUpdate : onFinish}
        >
          {!edit && (
            <div className="grid md:grid-cols-3 gap-x-3">
              <Item
                label="Account No"
                name="accountNo"
                rules={[{ required: true }]}
              >
                <Input disabled />
              </Item>

              <Item label="Email" name="email" rules={[{ required: true }]}>
                <Input />
              </Item>

              <Item
                label="Password"
                name="password"
                rules={[{ required: true }]}
              >
                <Input />
              </Item>
            </div>
          )}

          <div className="grid md:grid-cols-3 gap-x-3">
            <Item
              label="Fullname"
              name="fullname"
              rules={[{ required: true }]}
            >
              <Input />
            </Item>

            <Item label="Mobile" name="mobile" rules={[{ required: true }]}>
              <Input />
            </Item>

            <Item
              label="Father Name"
              name="fatherName"
              rules={[{ required: true }]}
            >
              <Input />
            </Item>

            <Item label="DOB" name="dob" rules={[{ required: true }]}>
              <Input type="date" />
            </Item>

            <Item label="Gender" name="gender" rules={[{ required: true }]}>
              <Select
                options={[
                  { label: "Male", value: "male" },
                  { label: "Female", value: "female" },
                ]}
              />
            </Item>

            <Item
              label="Currency"
              name="currency"
              rules={[{ required: true }]}
            >
              <Select
                options={[
                  { label: "INR", value: "inr" },
                  { label: "USD", value: "usd" },
                ]}
              />
            </Item>

            <Item label="Photo">
              <Input type="file" onChange={handlePhoto} />
            </Item>

            <Item label="Signature">
              <Input type="file" onChange={handleSignature} />
            </Item>

            <Item label="Document">
              <Input type="file" onChange={handleDocument} />
            </Item>
          </div>

          <Item label="Address" name="address" rules={[{ required: true }]}>
            <Input.TextArea />
          </Item>

          <Item className="flex justify-end">
            <Button
              loading={loading}
              htmlType="submit"
              className="!bg-blue-500 !text-white"
            >
              {edit ? "Update" : "Submit"}
            </Button>
          </Item>
        </Form>
      </Modal>
    </div>
  );
};

export default NewAccount;
