// src/pages/employee/Branch.jsx
import React, { useEffect, useState } from "react";
import { Card, Form, Input, Button, Table, Popconfirm, message } from "antd";
import Adminlayout from "../../Layout/Adminlayout";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import axios from "axios";

const { Item } = Form;

const trimData = (obj = {}) => {
  const out = {};
  Object.keys(obj).forEach((k) => {
    const v = obj[k];
    if (typeof v === "string") {
      const t = v.trim();
      if (t !== "") out[k] = t;
    } else if (v !== undefined) {
      out[k] = v;
    }
  });
  return out;
};

const Branch = () => {
  const [branchForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [allBranch, setAllBranch] = useState([]);
  const [edit, setEdit] = useState(null); // null = create mode, object = edit mode
  const [no, setNo] = useState(0);

  useEffect(() => {
    fetchBranches();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [no]);

  const fetchBranches = async () => {
    try {
      const { data } = await axios.get("/api/branch");
      setAllBranch(data.data || []);
    } catch (err) {
      console.error("Fetch error:", err);
      message.error("Unable to fetch data");
    }
  };

  // create new branch
  const onFinish = async (values) => {
    setLoading(true);
    try {
      const finalObj = trimData(values);
      // ensure proper key / unique identifier if needed by UI
      finalObj.key = finalObj.branchName || Date.now().toString();

      await axios.post("/api/branch", finalObj);

      message.success("Branch created successfully!");
      branchForm.resetFields();
      setNo((n) => n + 1);
      fetchBranches();
    } catch (err) {
      console.error("MAIN ERROR:", err);
      if (err?.response?.data?.error?.code === 11000) {
        branchForm.setFields([
          {
            name: "branchName",
            errors: ["Branch already exists"],
          },
        ]);
      } else {
        const msg = err?.response?.data?.message || "Something went wrong";
        message.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  // open edit mode, pre-fill form
  const onEditBranch = (obj) => {
    setEdit(obj);
    branchForm.setFieldsValue({
      branchName: obj.branchName,
      branchAddress: obj.branchAddress,
    });
  };

  // update existing branch
  const onUpdate = async (values) => {
    if (!edit) return;
    setLoading(true);
    try {
      const finalObj = trimData(values);
      await axios.put(`/api/branch/${edit._id}`, finalObj);
      message.success("Branch updated successfully!");
      branchForm.resetFields();
      setEdit(null);
      setNo((n) => n + 1);
      fetchBranches();
    } catch (err) {
      console.error("UPDATE ERROR:", err);
      message.error("Unable to update Branch!");
    } finally {
      setLoading(false);
    }
  };

  // delete branch
  const onDeleteBranch = async (id) => {
    try {
      await axios.delete(`/api/branch/${id}`);
      message.success("Branch deleted successfully!");
      setNo((n) => n + 1);
      fetchBranches();
    } catch (err) {
      console.error("DELETE ERROR:", err);
      message.error("Unable to delete branch!");
    }
  };

  const columns = [
    { title: "Branch Name", dataIndex: "branchName", key: "branchName" },
    { title: "Branch Address", dataIndex: "branchAddress", key: "branchAddress" },
    {
      title: "Action",
      key: "action",
      fixed: "right",
      render: (_, obj) => (
        <div className="flex gap-1">
          <Popconfirm
            title="Are you sure?"
            description="Once deleted, you cannot restore!"
            onConfirm={() => onDeleteBranch(obj._id)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="text" className="!bg-red-100 !text-red-500" icon={<DeleteOutlined />} />
          </Popconfirm>

          <Popconfirm
            title="Edit branch?"
            description="Open the form with branch details for editing."
            onConfirm={() => onEditBranch(obj)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="text" className="!bg-green-100 !text-green-500" icon={<EditOutlined />} />
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <Adminlayout>
      <div className="grid md:grid-cols-3 gap-3">
        <Card title={edit ? "Edit branch" : "Add new branch"}>
          <Form form={branchForm} onFinish={edit ? onUpdate : onFinish} layout="vertical">
            <Item name="branchName" label="Branch Name" rules={[{ required: true }]}>
              <Input />
            </Item>

            <Item label="Branch Address" name="branchAddress">
              <Input.TextArea />
            </Item>

            <Item>
              {edit ? (
                <div className="flex gap-2">
                  <Button loading={loading} type="primary" htmlType="submit" className="!w-full">
                    Update
                  </Button>
                  <Button
                    onClick={() => {
                      branchForm.resetFields();
                      setEdit(null);
                    }}
                    className="!w-full"
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button loading={loading} type="primary" htmlType="submit" className="!w-full">
                  Submit
                </Button>
              )}
            </Item>
          </Form>
        </Card>

        <Card className="md:col-span-2" title="Branch list" style={{ overflowX: "auto" }}>
          <Table columns={columns} dataSource={allBranch} scroll={{ x: "max-content" }} rowKey="_id" />
        </Card>
      </div>
    </Adminlayout>
  );
};

export default Branch;
