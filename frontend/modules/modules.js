// frontend/modules/modules.js
import axios from "axios";
import jsPDF from "jspdf";
import "jspdf-autotable";

/** Axios instance factory */
export const http = (accessToken = null) => {
  const token = accessToken || localStorage.getItem("authToken") || "";

  const instance = axios.create({
    baseURL: import.meta.env.VITE_BASEURL,
  });

  if (token) {
    instance.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  }
  return instance;
};

/** Trim object data */
export const trimData = (obj = {}) => {
  const out = {};
  Object.entries(obj).forEach(([k, v]) => {
    if (typeof v === "string") {
      const t = v.trim();
      if (t !== "") out[k] = t;
    } else if (v !== undefined && v !== null) {
      out[k] = v;
    }
  });
  return out;
};

/** Generic fetch w/ token support (SWR compatible) */
export const fetchData = async (url) => {
  const res = await http().get(url);  // ✅ token included automatically
  return res.data;
};

export const fetchEmployees = fetchData;

/** Upload a single file */
export const uploadFile = async (file, folderName) => {
  const formData = new FormData();
  formData.append("xyz", file);

  const httpReq = http();
  const response = await httpReq.post(
    `/api/upload?folderName=${encodeURIComponent(folderName)}`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return response.data;
};

/** Date format */
export const formatDate = (d) => {
  if (!d) return "-"; // 🛠 prevent crash

  const date = new Date(d);
  if (isNaN(date.getTime())) return "-"; // 🛠 prevent Invalid Date

  let dd = date.getDate();
  let mm = date.getMonth() + 1;
  const yy = date.getFullYear();
  const tt = date.toLocaleTimeString();

  dd = dd < 10 ? "0" + dd : dd;
  mm = mm < 10 ? "0" + mm : mm;

  return `${dd}-${mm}-${yy} ${tt}`;
};

/** Print transactions */
export const printBankTransactions = (data = []) => {
  if (!Array.isArray(data) || data.length === 0) {
    alert("No transactions to print!");
    return;
  }

  let html = `
  <html>
  <head>
  <title>Bank Transactions Details</title></head>
  <body>
  <h2>Bank Transactions Details</h2>
  <table border="1" style="width:100%; border-collapse:collapse">
  <tr>
     <th>Account No</th><th>Branch</th><th>Type</th><th>Amount</th><th>Date</th>
  </tr>`;

  data.forEach((t) => {
    html += `
    <tr>
      <td>${t.accountNo}</td>
      <td>${t.branch}</td>
      <td>${t.transactionType}</td>
      <td>${t.transactionAmount}</td>
      <td>${formatDate(t.createdAt)}</td>
    </tr>`;
  });

  html += `</table></body></html>`;

  const nw = window.open("", "_blank");
  nw.document.write(html);
  nw.document.close();
  nw.print();
};

/** Download PDF ✔ fixed name */
export const downloadTransactions = (data = []) => {
  if (!data.length) return alert("No transaction data found!");

  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  const title = "Bank Transactions Details";
  const textWidth = doc.getTextWidth(title);
  doc.text(title, (pageWidth - textWidth) / 2, 15);

  const tableData = data.map((item) => [
    item.accountNo,
    item.branch,
    item.transactionType.toUpperCase(),
    item.transactionAmount,
    formatDate(item.createdAt),
  ]);

  doc.autoTable({
    head: [["Account No", "Branch", "Type", "Amount", "Date"]],
    body: tableData,
    startY: 25,
    theme: "grid",
    styles: { halign: "center" },
    headStyles: { fillColor: [0, 102, 204], halign: "center" },
  });

  const totalCredit = data
    .filter((t) => t.transactionType === "cr")
    .reduce((sum, t) => sum + Number(t.transactionAmount), 0);

  const totalDebit = data
    .filter((t) => t.transactionType === "dr")
    .reduce((sum, t) => sum + Number(t.transactionAmount), 0);

  const balance = totalCredit - totalDebit;

  const finalY = doc.lastAutoTable.finalY + 10;

  doc.autoTable({
    startY: finalY,
    head: [["Summary", "Amount"]],
    body: [
      ["Total Credit", totalCredit],
      ["Total Debit", totalDebit],
      ["Balance", balance],
    ],
    theme: "grid",
  });

  doc.save("Bank_Transactions.pdf");
};
