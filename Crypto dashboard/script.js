const lineCtx = document.getElementById("lineChart").getContext("2d");
const barCtx = document.getElementById("barChart").getContext("2d");
const tableBody = document.querySelector("#data-table tbody");
const cryptoSelect = document.getElementById("crypto-select");
const daysSelect = document.getElementById("days-select");
const exportBtn = document.getElementById("export");

let lineChart, barChart;

// Fetch crypto data from CoinGecko
async function fetchData(coin = "bitcoin", days = 7) {
  const url = `https://api.coingecko.com/api/v3/coins/${coin}/market_chart?vs_currency=usd&days=${days}`;
  const res = await fetch(url);
  return res.json();
}

// Render charts + table
async function renderDashboard() {
  const coin = cryptoSelect.value;
  const days = daysSelect.value;

  const data = await fetchData(coin, days);
  const prices = data.prices.map(p => ({ date: new Date(p[0]).toLocaleDateString(), value: p[1] }));

  // update table
  tableBody.innerHTML = "";
  prices.forEach(p => {
    tableBody.innerHTML += `<tr><td>${p.date}</td><td>$${p.value.toFixed(2)}</td></tr>`;
  });

  const labels = prices.map(p => p.date);
  const values = prices.map(p => p.value);

  // Destroy old charts if they exist
  if (lineChart) lineChart.destroy();
  if (barChart) barChart.destroy();

  // Line chart
  lineChart = new Chart(lineCtx, {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: `${coin} Price (USD)`,
        data: values,
        borderColor: "blue",
        fill: false
      }]
    }
  });

  // Bar chart
  barChart = new Chart(barCtx, {
    type: "bar",
    data: {
      labels,
      datasets: [{
        label: "Daily Price",
        data: values,
        backgroundColor: "orange"
      }]
    }
  });
}

// Export table to CSV
function exportCSV() {
  let csv = "Date,Price\n";
  document.querySelectorAll("#data-table tbody tr").forEach(row => {
    const cols = row.querySelectorAll("td");
    csv += `${cols[0].innerText},${cols[1].innerText}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "crypto_data.csv";
  a.click();
}

cryptoSelect.addEventListener("change", renderDashboard);
daysSelect.addEventListener("change", renderDashboard);
exportBtn.addEventListener("click", exportCSV);

// Initial render
renderDashboard();
