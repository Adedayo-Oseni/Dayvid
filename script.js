const monthOrder = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const labData = [
  { month: "Jan", region: "North", segment: "Enterprise", revenue: 128000, profit: 25200, orders: 410 },
  { month: "Jan", region: "West", segment: "SMB", revenue: 82000, profit: 14760, orders: 385 },
  { month: "Feb", region: "North", segment: "Enterprise", revenue: 134000, profit: 26700, orders: 428 },
  { month: "Feb", region: "South", segment: "Consumer", revenue: 76000, profit: 12160, orders: 398 },
  { month: "Mar", region: "West", segment: "SMB", revenue: 91000, profit: 17290, orders: 420 },
  { month: "Mar", region: "East", segment: "Consumer", revenue: 80500, profit: 13280, orders: 402 },
  { month: "Apr", region: "North", segment: "Enterprise", revenue: 142500, profit: 29920, orders: 450 },
  { month: "Apr", region: "South", segment: "SMB", revenue: 88400, profit: 16220, orders: 430 },
  { month: "May", region: "West", segment: "Enterprise", revenue: 149800, profit: 31810, orders: 468 },
  { month: "May", region: "East", segment: "Consumer", revenue: 84200, profit: 13890, orders: 415 },
  { month: "Jun", region: "North", segment: "SMB", revenue: 93600, profit: 17420, orders: 444 },
  { month: "Jun", region: "South", segment: "Consumer", revenue: 87900, profit: 14150, orders: 436 },
  { month: "Jul", region: "West", segment: "Enterprise", revenue: 157400, profit: 34600, orders: 482 },
  { month: "Jul", region: "East", segment: "SMB", revenue: 97800, profit: 18610, orders: 451 },
  { month: "Aug", region: "North", segment: "Enterprise", revenue: 163200, profit: 35990, orders: 496 },
  { month: "Aug", region: "South", segment: "Consumer", revenue: 90100, profit: 14580, orders: 448 },
  { month: "Sep", region: "West", segment: "SMB", revenue: 100500, profit: 19140, orders: 462 },
  { month: "Sep", region: "East", segment: "Enterprise", revenue: 154900, profit: 33780, orders: 474 },
  { month: "Oct", region: "North", segment: "Consumer", revenue: 95500, profit: 16840, orders: 455 },
  { month: "Oct", region: "South", segment: "SMB", revenue: 102200, profit: 19830, orders: 470 },
  { month: "Nov", region: "West", segment: "Enterprise", revenue: 168800, profit: 38290, orders: 504 },
  { month: "Nov", region: "East", segment: "Consumer", revenue: 93400, profit: 15300, orders: 459 },
  { month: "Dec", region: "North", segment: "Enterprise", revenue: 176500, profit: 40940, orders: 525 },
  { month: "Dec", region: "South", segment: "SMB", revenue: 109600, profit: 21640, orders: 488 }
];

const regionFilter = document.getElementById("regionFilter");
const segmentFilter = document.getElementById("segmentFilter");
const kpiRevenue = document.getElementById("kpiRevenue");
const kpiProfit = document.getElementById("kpiProfit");
const kpiMargin = document.getElementById("kpiMargin");
const kpiOrders = document.getElementById("kpiOrders");
const tableBody = document.getElementById("labTable");
const chartCanvas = document.getElementById("trendChart");

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

const number = new Intl.NumberFormat("en-US");

function unique(values) {
  return [...new Set(values)];
}

function createOptions(select, options) {
  select.innerHTML = "";
  const allOption = document.createElement("option");
  allOption.value = "All";
  allOption.textContent = "All";
  select.appendChild(allOption);

  options.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  });
}

function getFilteredRows() {
  const region = regionFilter.value;
  const segment = segmentFilter.value;

  return labData.filter((row) => {
    const regionOk = region === "All" || row.region === region;
    const segmentOk = segment === "All" || row.segment === segment;
    return regionOk && segmentOk;
  });
}

function updateKpis(rows) {
  const revenue = rows.reduce((sum, row) => sum + row.revenue, 0);
  const profit = rows.reduce((sum, row) => sum + row.profit, 0);
  const orders = rows.reduce((sum, row) => sum + row.orders, 0);
  const margin = revenue === 0 ? 0 : (profit / revenue) * 100;

  kpiRevenue.textContent = currency.format(revenue);
  kpiProfit.textContent = currency.format(profit);
  kpiMargin.textContent = `${margin.toFixed(1)}%`;
  kpiOrders.textContent = number.format(orders);
}

function toMonthlySeries(rows) {
  return monthOrder.map((month) => {
    const monthRows = rows.filter((row) => row.month === month);
    return {
      month,
      revenue: monthRows.reduce((sum, row) => sum + row.revenue, 0),
      profit: monthRows.reduce((sum, row) => sum + row.profit, 0)
    };
  });
}

function drawLine(ctx, points, color) {
  if (points.length === 0) return;
  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.stroke();

  points.forEach((point) => {
    ctx.beginPath();
    ctx.fillStyle = color;
    ctx.arc(point.x, point.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawLegend(ctx, width) {
  const items = [
    { label: "Revenue", color: "#0f766e" },
    { label: "Profit", color: "#ea580c" }
  ];

  let x = width - 210;
  const y = 26;
  ctx.font = "13px Space Grotesk";
  ctx.textBaseline = "middle";

  items.forEach((item) => {
    ctx.fillStyle = item.color;
    ctx.fillRect(x, y - 5, 16, 10);
    ctx.fillStyle = "#2c414b";
    ctx.fillText(item.label, x + 22, y);
    x += 92;
  });
}

function drawChart(rows) {
  const ctx = chartCanvas.getContext("2d");
  const parentWidth = chartCanvas.parentElement.clientWidth - 20;
  const chartHeight = 420;
  const ratio = window.devicePixelRatio || 1;

  chartCanvas.width = parentWidth * ratio;
  chartCanvas.height = chartHeight * ratio;
  chartCanvas.style.height = `${chartHeight}px`;
  chartCanvas.style.width = `${parentWidth}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const series = toMonthlySeries(rows);
  const maxValue = Math.max(...series.map((item) => item.revenue), ...series.map((item) => item.profit), 1000);

  const padding = { top: 42, right: 28, bottom: 58, left: 64 };
  const w = parentWidth;
  const h = chartHeight;
  const innerW = w - padding.left - padding.right;
  const innerH = h - padding.top - padding.bottom;

  ctx.clearRect(0, 0, w, h);

  const background = ctx.createLinearGradient(0, 0, 0, h);
  background.addColorStop(0, "rgba(255, 247, 232, 0.55)");
  background.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(27, 43, 52, 0.15)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padding.left, padding.top);
  ctx.lineTo(padding.left, h - padding.bottom);
  ctx.lineTo(w - padding.right, h - padding.bottom);
  ctx.stroke();

  const steps = 5;
  ctx.font = "12px Space Grotesk";
  ctx.fillStyle = "#4f6772";
  for (let i = 0; i <= steps; i += 1) {
    const y = padding.top + (innerH / steps) * i;
    const value = Math.round((maxValue * (steps - i)) / steps);
    ctx.strokeStyle = "rgba(27, 43, 52, 0.08)";
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(w - padding.right, y);
    ctx.stroke();
    ctx.fillText(currency.format(value), 8, y + 4);
  }

  const revenuePoints = [];
  const profitPoints = [];

  series.forEach((item, index) => {
    const x = padding.left + (innerW / (series.length - 1)) * index;
    const revenueY = padding.top + innerH - (item.revenue / maxValue) * innerH;
    const profitY = padding.top + innerH - (item.profit / maxValue) * innerH;

    revenuePoints.push({ x, y: revenueY });
    profitPoints.push({ x, y: profitY });

    ctx.fillStyle = "#4f6772";
    ctx.fillText(item.month, x - 10, h - padding.bottom + 24);
  });

  drawLine(ctx, revenuePoints, "#0f766e");
  drawLine(ctx, profitPoints, "#ea580c");
  drawLegend(ctx, w);

  ctx.fillStyle = "#2c414b";
  ctx.font = "600 14px Space Grotesk";
  ctx.fillText("Monthly Revenue vs Profit", padding.left, 24);
}

function updateTable(rows) {
  const sorted = [...rows].sort((a, b) => b.revenue - a.revenue);
  tableBody.innerHTML = "";

  sorted.forEach((row) => {
    const tr = document.createElement("tr");
    const margin = row.revenue === 0 ? 0 : (row.profit / row.revenue) * 100;
    tr.innerHTML = `
      <td>${row.month}</td>
      <td>${row.region}</td>
      <td>${row.segment}</td>
      <td>${currency.format(row.revenue)}</td>
      <td>${currency.format(row.profit)}</td>
      <td>${margin.toFixed(1)}%</td>
    `;
    tableBody.appendChild(tr);
  });
}

function refreshLab() {
  const rows = getFilteredRows();
  updateKpis(rows);
  drawChart(rows);
  updateTable(rows);
}

function bootFilters() {
  createOptions(regionFilter, unique(labData.map((row) => row.region)));
  createOptions(segmentFilter, unique(labData.map((row) => row.segment)));
}

function bootReveal() {
  const revealItems = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18 });

  revealItems.forEach((item) => observer.observe(item));
}

let resizeTimer = null;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(refreshLab, 140);
});

regionFilter.addEventListener("change", refreshLab);
segmentFilter.addEventListener("change", refreshLab);

bootFilters();
bootReveal();
refreshLab();
