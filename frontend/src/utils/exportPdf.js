import { jsPDF } from "jspdf";
import dayjs from "dayjs";

function money(n) {
  return `Rs. ${Number(n || 0).toFixed(2)}`;
}

function truncate(s, n = 60) {
  if (!s) return "—";
  const str = String(s);
  return str.length > n ? str.slice(0, n - 1) + "…" : str;
}

async function fetchJson(url, token) {
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return [];
  return res.json();
}

// main export function
export async function exportMonthlyReport(year, month, token) {
  const auth = token || localStorage.getItem("token");
  if (!auth) throw new Error("No auth token");

  // Fetch data in parallel
  const [summary, budgets, categories, expenses] = await Promise.all([
    fetchJson(
      `http://localhost:8081/expenses/summary?year=${year}&month=${month}`,
      auth
    ),
    fetchJson(
      `http://localhost:8081/budgets?year=${year}&month=${month}&spent=true`,
      auth
    ),
    fetchJson(`http://localhost:8081/categories`, auth),
    fetchJson(
      `http://localhost:8081/expenses?year=${year}&month=${month}`,
      auth
    ).catch(() => []),
  ]);

  // If expenses endpoint doesn't exist for month listing, fall back to recent
  const expensesList = Array.isArray(expenses) ? expenses : [];

  // capture chart canvases inside the monthly-report container
  const container = document.querySelector(".monthly-report");
  const canvases = container
    ? Array.from(container.querySelectorAll("canvas"))
    : [];
  const images = [];
  for (const c of canvases) {
    try {
      images.push(c.toDataURL("image/png", 1.0));
    } catch (e) {
      // ignore
    }
  }

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 40;

  doc.setFontSize(16);
  doc.text("MoneyMap - Monthly Financial Report", pageWidth / 2, y, {
    align: "center",
  });
  y += 18;
  doc.setFontSize(10);
  doc.text(
    `Month: ${dayjs(new Date(year, month - 1, 1)).format("MMMM YYYY")}`,
    pageWidth / 2,
    y,
    { align: "center" }
  );
  y += 24;

  // Summary totals
  const totalBudget = (budgets || []).reduce((s, b) => s + (b.amount || 0), 0);
  const totalSpent = (budgets || []).reduce((s, b) => s + (b.spent || 0), 0);
  const remaining = Math.max(0, totalBudget - totalSpent);

  doc.setFontSize(12);
  doc.text("Summary", 40, y);
  y += 14;
  doc.setFontSize(10);
  doc.text(`Total Budget: ${money(totalBudget)}`, 40, y);
  y += 12;
  doc.text(`Total Spent: ${money(totalSpent)}`, 40, y);
  y += 12;
  doc.text(`Remaining: ${money(remaining)}`, 40, y);
  y += 18;

  // Insert charts (if any)
  if (images.length > 0) {
    // place first image left and second right if two images
    const imgW = (pageWidth - 80) * 0.48;
    const imgH = 220;
    if (images[0]) {
      doc.addImage(images[0], "PNG", 40, y, imgW, imgH);
    }
    if (images[1]) {
      doc.addImage(images[1], "PNG", 40 + imgW + 16, y, imgW, imgH);
    }
    y += imgH + 18;
  }

  // Budget per category table
  doc.setFontSize(12);
  doc.text("Budget per category", 40, y);
  y += 14;
  doc.setFontSize(10);
  // header
  doc.text("Category", 40, y);
  doc.text("Budget", 240, y);
  doc.text("Spent", 340, y);
  doc.text("Remaining", 440, y);
  y += 12;

  const catMap = new Map((categories || []).map((c) => [c.id, c.name]));
  for (const b of budgets || []) {
    if (y > 720) {
      doc.addPage();
      y = 40;
    }
    const name = catMap.get(b.categoryId) || `#${b.categoryId}`;
    const spent = b.spent || 0;
    doc.text(name, 40, y);
    doc.text(money(b.amount), 240, y);
    doc.text(money(spent), 340, y);
    doc.text(money(Math.max(0, b.amount - spent)), 440, y);
    y += 12;
  }

  y += 12;
  doc.setFontSize(12);
  doc.text("Expenses (this month)", 40, y);
  y += 14;
  doc.setFontSize(10);
  // table header (added Description column)
  doc.text("Date", 40, y);
  doc.text("Name", 100, y);
  doc.text("Description", 220, y);
  doc.text("Category", 360, y);
  doc.text("Amount", 480, y);
  y += 12;

  for (const e of expensesList) {
    if (y > 760) {
      doc.addPage();
      y = 40;
    }
    const dateStr = dayjs(e.date).format("YYYY-MM-DD");
    doc.text(dateStr, 40, y);
    doc.text(e.name || "—", 100, y);
    // description (truncate to keep layout)
    doc.text(truncate(e.description, 60), 220, y);
    const cname = (e.category && e.category.name) || "";
    doc.text(cname, 360, y);
    doc.text(money(e.amount), 480, y);
    y += 12;
  }

  // finalize
  const filename = `monthly-report-${year}-${String(month).padStart(
    2,
    "0"
  )}.pdf`;
  doc.save(filename);
}

export default exportMonthlyReport;
