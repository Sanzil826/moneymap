import React, { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from "chart.js";
import { Pie, Bar } from "react-chartjs-2";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
);

export default function ExpenseCharts({ year, month, token }) {
  const auth = token || localStorage.getItem("token");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [labels, setLabels] = useState([]);
  const [spentData, setSpentData] = useState([]);
  const [budgetData, setBudgetData] = useState([]);
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (!auth) return;
    let mounted = true;
    async function load() {
      try {
        setLoading(true);
        setError("");

        const [sumRes, budRes, catRes] = await Promise.all([
          fetch(
            `http://localhost:8081/expenses/summary?year=${year}&month=${month}`,
            { headers: { Authorization: `Bearer ${auth}` } }
          ),
          fetch(
            `http://localhost:8081/budgets?year=${year}&month=${month}&spent=true`,
            { headers: { Authorization: `Bearer ${auth}` } }
          ),
          fetch("http://localhost:8081/categories", {
            headers: { Authorization: `Bearer ${auth}` },
          }),
        ]);

        const summary = sumRes.ok ? await sumRes.json() : [];
        const budgets = budRes.ok ? await budRes.json() : [];
        const categories = catRes.ok ? await catRes.json() : [];

        // Map categoryId -> name
        const catMap = new Map(categories.map((c) => [c.id, c.name]));

        // Build list of category ids appearing in either budgets or summary
        const idSet = new Set();
        budgets.forEach((b) => idSet.add(b.categoryId));
        summary.forEach((s) => idSet.add(s.categoryId));

        const ids = Array.from(idSet);
        const lbls = ids.map((id) => catMap.get(id) || `#${id}`);

        // prepare arrays
        const spentArr = ids.map((id) => {
          const r = summary.find((s) => s.categoryId === id);
          return r ? Number(r.total || 0) : 0;
        });
        const budArr = ids.map((id) => {
          const b = budgets.find((x) => x.categoryId === id);
          return b ? Number(b.amount || 0) : 0;
        });

        const totalBudget = budArr.reduce((s, x) => s + x, 0);
        const totalSpent = spentArr.reduce((s, x) => s + x, 0);
        const rem = Math.max(0, totalBudget - totalSpent);

        if (mounted) {
          setLabels(lbls);
          setSpentData(spentArr);
          setBudgetData(budArr);
          setRemaining(rem);
        }
      } catch (e) {
        console.error(e);
        if (mounted) setError("Failed to load chart data");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    // re-load charts when an expense is added elsewhere in the app
    window.addEventListener("expense:added", load);
    return () => (mounted = false);
  }, [auth, year, month]);

  const palette = [
    "#3b82f6",
    "#ef4444",
    "#f59e0b",
    "#8b5cf6",
    "#06b6d4",
    "#f97316",
    "#e11d48",
    "#10b981",
  ];

  // generate a palette large enough for any number of categories using HSL
  function generatePalette(n) {
    if (!n || n <= 0) return [];
    // if n is small, reuse base palette for nicer colors
    if (n <= palette.length) return palette.slice(0, n);
    const out = [];
    for (let i = 0; i < n; i++) {
      const hue = Math.round((i * 360) / n);
      // use moderate saturation and lightness for good contrast
      out.push(`hsl(${hue} 65% 55%)`);
    }
    return out;
  }

  // Pie: show spent per category and remaining (green)
  const pieLabels = [...labels];
  const pieValues = [...spentData];
  // create colors sized to the exact number of pie slices (including Remaining)
  const pieColors = generatePalette(pieLabels.length + (remaining > 0 ? 1 : 0));
  if (remaining > 0) {
    pieLabels.push("Remaining");
    pieValues.push(remaining);
    // ensure Remaining is green - overwrite last color
    pieColors[pieColors.length - 1] = "#2e7d32";
  }

  const pieData = {
    labels: pieLabels,
    datasets: [
      {
        data: pieValues,
        backgroundColor: pieColors,
        borderWidth: 1,
      },
    ],
  };

  const barData = {
    labels: labels,
    datasets: [
      {
        label: "Budget",
        data: budgetData,
        backgroundColor: "#10b981",
      },
      {
        label: "Spent",
        data: spentData,
        backgroundColor: "rgba(239,68,68,0.8)",
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: "top" } },
  };

  return (
    <div style={{ color: "#fff" }}>
      {loading && <div style={{ color: "#888" }}>Loading charts...</div>}
      {error && <div style={{ color: "#ff8686" }}>{error}</div>}
      {!loading && !error && (
        <div
          style={{
            display: "flex",
            gap: 16,
            alignItems: "stretch",
            width: "100%",
          }}
        >
          {/* Left: Pie (compact) */}
          <div
            style={{
              flex: "0 0 36%",
              minWidth: 220,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <h4 style={{ margin: "0 0 8px 0", fontSize: "0.95rem" }}>
              Category share
            </h4>
            <div style={{ height: 220 }}>
              <Pie data={pieData} options={chartOptions} />
            </div>
          </div>

          {/* Right: Bar (takes remaining space) */}
          <div
            style={{
              flex: 1,
              minWidth: 300,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <h4 style={{ margin: "0 0 8px 0", fontSize: "0.95rem" }}>
              Budget vs Spent
            </h4>
            <div style={{ height: 220 }}>
              <Bar data={barData} options={chartOptions} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
