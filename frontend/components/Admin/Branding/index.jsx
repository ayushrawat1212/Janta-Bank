// src/pages/branding/Branding.jsx
import React, { useState, useEffect } from "react";
import { Button, Card, Form, Input, message } from "antd";
import Adminlayout from "../../Layout/Adminlayout";
import { EditFilled } from "@ant-design/icons";
import axios from "axios";
import swal from "sweetalert";
import { trimData, http } from "../../../modules/modules";

const { Item } = Form;

const Branding = () => {
  const [bankForm] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const [loading, setLoading] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [brandings, setBrandings] = useState(null);
  const [no, setNo] = useState(0);
  const [edit, setEdit] = useState(false);

  // get app branding data
  useEffect(() => {
    fetchBranding();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchBranding = async () => {
    try {
      const httpReq = http();
      const { data } = await httpReq.get("/api/branding");
      const item = data?.data?.[0] || null;
      if (item) {
        bankForm.setFieldsValue(item);
        setBrandings(item);
        setEdit(true);
      } else {
        setBrandings(null);
        setEdit(false);
      }
    } catch (err) {
      console.error("Fetch branding error:", err);
      messageApi.error("Unable to fetch data !");
    }
  };

  // store bank details in database
  const onFinish = async (values) => {
    try {
      setLoading(true);
      const finalObj = trimData(values);
      finalObj.bankLogo = profileImage ? profileImage : "bankImages/dummy.jpg";

      const userInfo = {
        email: finalObj.email,
        fullname: finalObj.fullname,
        password: finalObj.password,
        userType: "admin",
        isActive: true,
        profile: "bankImages/dummy.jpg",
      };

      const httpReq = http();
      await httpReq.post("/api/branding", finalObj);

      // create admin user only if required fields present
      if (finalObj.email && finalObj.password && finalObj.fullname) {
        await httpReq.post("/api/users", userInfo);
      }

      messageApi.success("Branding stored successfully !");
      bankForm.resetFields();
      setProfileImage(null);
      setNo((n) => n + 1);
      fetchBranding();
    } catch (error) {
      console.error("Store branding error:", error);
      messageApi.error("Unable to store branding !");
    } finally {
      setLoading(false);
    }
  };

  // update bank details in database
  const onUpdate = async (values) => {
    try {
      setLoading(true);
      const finalObj = trimData(values);

      if (profileImage) {
        finalObj.bankLogo = profileImage;
      }

      const httpReq = http();
      await httpReq.put(`/api/branding/${brandings._id}`, finalObj);
      messageApi.success("Branding updated successfully !");
      bankForm.resetFields();
      setProfileImage(null);
      setNo((n) => n + 1);
      fetchBranding();
    } catch (error) {
      console.error("Update branding error:", error);
      messageApi.error("Unable to update branding !");
    } finally {
      setLoading(false);
    }
  };

  // handle image upload (returns filename/path from server)
  const handleUpload = async (e) => {
    try {
      if (!e.target.files || e.target.files.length === 0) return;
      let file = e.target.files[0];
      const formData = new FormData();
      formData.append("xyz", file);

      const { data } = await axios.post("/api/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // tolerant assignment
      const uploaded = data.filename || data.file || data;
      setProfileImage(uploaded);
      swal("Success", "Image uploaded!", "success");
    } catch (err) {
      console.error("UPLOAD ERROR:", err);
      swal("Failed", "Unable to upload file", "warning");
    }
  };

  return (
    <Adminlayout>
      {contextHolder}
      <Card
        title="Bank Details"
        extra={<Button onClick={() => setEdit((v) => !v)} icon={<EditFilled />} />}
      >
        <Form
          form={bankForm}
          layout="vertical"
          onFinish={brandings ? onUpdate : onFinish}
          disabled={edit}
        >
          <div className="grid md:grid-cols-3 gap-x-3">
            <Item label="Bank Name" name="bankName" rules={[{ required: true }]}>
              <Input />
            </Item>

            <Item label="Bank Tagline" name="bankTagline" rules={[{ required: true }]}>
              <Input />
            </Item>

            <Item label="Bank Logo" name="xyz">
              <input type="file" accept="image/*" onChange={handleUpload} />
            </Item>

            <Item label="Bank Account No" name="bankAccountNo" rules={[{ required: true }]}>
              <Input />
            </Item>

            <Item
              label="Bank Account Transaction Id"
              name="bankAccountTransactionId"
              rules={[{ required: true }]}
            >
              <Input />
            </Item>

            <Item label="Bank Address" name="bankAddress" rules={[{ required: true }]}>
              <Input />
            </Item>

            <div className={`${brandings ? "hidden" : "md:col-span-3 grid md:grid-cols-3 gap-x-3"}`}>
              <Item
                label="Admin Fullname"
                name="fullname"
                rules={[{ required: brandings ? false : true }]}
              >
                <Input />
              </Item>

              <Item
                label="Admin Email"
                name="email"
                rules={[{ required: brandings ? false : true, type: "email" }]}
              >
                <Input />
              </Item>

              <Item
                label="Admin Password"
                name="password"
                rules={[{ required: brandings ? false : true }]}
              >
                <Input.Password />
              </Item>
            </div>

            <Item label="Bank Linkedin" name="bankLinkedin">
              <Input type="url" />
            </Item>

            <Item label="Bank Twitter" name="bankTwitter">
              <Input type="url" />
            </Item>

            <Item label="Bank Facebook" name="bankFacebook">
              <Input type="url" />
            </Item>
          </div>

          <Item label="Bank Description" name="bankDesc">
            <Input.TextArea />
          </Item>

          {brandings ? (
            <Item className="flex justify-end items-center">
              <Button
                loading={loading}
                type="text"
                className="!bg-rose-500 !text-white !font-bold"
                htmlType="submit"
              >
                Update
              </Button>
            </Item>
          ) : (
            <Item className="flex justify-end items-center">
              <Button
                loading={loading}
                type="text"
                className="!bg-blue-500 !text-white !font-bold"
                htmlType="submit"
              >
                Submit
              </Button>
            </Item>
          )}
        </Form>
      </Card>
    </Adminlayout>
  );
};

export default Branding;
