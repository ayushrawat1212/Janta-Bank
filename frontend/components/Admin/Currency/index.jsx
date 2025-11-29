// src/pages/employee/currency.jsx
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

const Currency = () => {
  const [currencyForm] = Form.useForm();
  const [messageApi, context] = message.useMessage();
  const [loading, setLoading] = useState(false);
  const [allCurrency, setAllCurrency] = useState([]);
  const [edit, setEdit] = useState(null); // null = create mode, object = edit mode
  const [no, setNo] = useState(0);

  useEffect(() => {
    fetchCurrencies();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [no]);

  const fetchCurrencies = async () => {
    try {
      const { data } = await axios.get("/api/currency");
      setAllCurrency(data.data || []);
    } catch (err) {
      console.error("Fetch error:", err);
      messageApi.error("Unable to fetch data");
    }
  };

  // create new currency
  const onFinish = async (values) => {
    setLoading(true);
    try {
      const finalObj = trimData(values);
      // ensure proper key / unique identifier if needed by UI
      finalObj.key = finalObj.currencyName || Date.now().toString();

      await axios.post("/api/currency", finalObj);

      messageApi.success("Currency created successfully!");
      currencyForm.resetFields();
      setNo((n) => n + 1);
      fetchCurrencies();
    } catch (err) {
      console.error("MAIN ERROR:", err);
      if (err?.response?.data?.error?.code === 11000) {
        currencyForm.setFields([
          {
            name: "currencyName",
            errors: ["Currency already exists"],
          },
        ]);
      } else {
        const msg = err?.response?.data?.message || "Something went wrong";
        messageApi.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  // open edit mode, pre-fill form
  const onEditCurrency = (obj) => {
    setEdit(obj);
    currencyForm.setFieldsValue({
      currencyName: obj.currencyName,
      currencyDescription: obj.currencyDescription,
    });
  };

  // update existing currency
  const onUpdate = async (values) => {
    if (!edit) return;
    setLoading(true);
    try {
      const finalObj = trimData(values);
      await axios.put(`/api/currency/${edit._id}`, finalObj);
      messageApi.success("Currency updated successfully!");
      currencyForm.resetFields();
      setEdit(null);
      setNo((n) => n + 1);
      fetchCurrencies();
    } catch (err) {
      console.error("UPDATE ERROR:", err);
      messageApi.error("Unable to update currency!");
    } finally {
      setLoading(false);
    }
  };

  // delete currency
  const onDeleteCurrency = async (id) => {
    try {
      await axios.delete(`/api/currency/${id}`);
      messageApi.success("Currency deleted successfully!");
      setNo((n) => n + 1);
      fetchCurrencies();
    } catch (err) {
      console.error("DELETE ERROR:", err);
      messageApi.error("Unable to delete currency!");
    }
  };

  const columns = [
    { title: "Currency Name", dataIndex: "currencyName", key: "currencyName" },
    {
      title: "Currency Description",
      dataIndex: "currencyDescription",
      key: "currencyDescription",
    },
    {
      title: "Action",
      key: "action",
      fixed: "right",
      render: (_, obj) => (
        <div className="flex gap-1">
          <Popconfirm
            title="Are you sure?"
            description="Once deleted, you cannot restore!"
            onConfirm={() => onDeleteCurrency(obj._id)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="text" className="!bg-red-100 !text-red-500" icon={<DeleteOutlined />} />
          </Popconfirm>

          <Popconfirm
            title="Edit currency?"
            description="Open the form with currency details for editing."
            onConfirm={() => onEditCurrency(obj)}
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
      {context}
      <div className="grid md:grid-cols-3 gap-3">
        <Card title={edit ? "Edit Currency" : "Add New Currency"}>
          <Form form={currencyForm} onFinish={edit ? onUpdate : onFinish} layout="vertical">
            <Item name="currencyName" label="Currency Name" rules={[{ required: true }]}>
              <Input />
            </Item>

            <Item label="Currency Description" name="currencyDescription">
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
                      currencyForm.resetFields();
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

        <Card className="md:col-span-2" title="Currency List" style={{ overflowX: "auto" }}>
          <Table columns={columns} dataSource={allCurrency} scroll={{ x: "max-content" }} rowKey="_id" />
        </Card>
      </div>
    </Adminlayout>
  );
};

export default Currency;
