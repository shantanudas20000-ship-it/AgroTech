/* =========================================
   AGROTECH - FIREBASE LIVE DASHBOARD
========================================= */

// Replace with your Firebase Web configuration
const firebaseConfig = {
  apiKey: "AIzaSyD5KgBHofSGLzVYVCsNNFnfkD80n5iQZTE",
  databaseURL: "https://agrotech-4e2b4-default-rtdb.firebaseio.com",
  projectId: "agrotech-4e2b4"
};


// 2. Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.database();

// 3. Elements
const $ = id => document.getElementById(id);

const ui = {
  soilMoisture: $("soilMoisture"),
  airTemperature: $("airTemperature"),
  airHumidity: $("airHumidity"),
  soilTemperature: $("soilTemperature"),
  lightRaw: $("lightRaw"),
  waterRaw: $("waterRaw"),
  soilStatus: $("soilStatus"),
  moistureBar: $("moistureBar"),
  airTempBar: $("airTempBar"),
  humidityBar: $("humidityBar"),
  soilTempBar: $("soilTempBar"),
  lightBar: $("lightBar"),
  waterBar: $("waterBar"),
  connectionDot: $("connectionDot"),
  connectionText: $("connectionText"),
  deviceStatus: $("deviceStatus"),
  heroStatus: $("heroStatus"),
  deviceInfo: $("deviceInfo"),
  databaseInfo: $("databaseInfo"),
  lastUpdate: $("lastUpdate")
};

// 4. Chart storage
const labels = [];
const moistureData = [];
const temperatureData = [];
const humidityData = [];

function createChart(id, label, values, color, suffix) {
  const canvas = $(id);
  if (!canvas) return null;

  return new Chart(canvas, {
    type: "line",
    data: {
      labels: labels,
      datasets: [{
        label: label,
        data: values,
        borderColor: color,
        backgroundColor: color + "22",
        fill: true,
        tension: 0.35,
        pointRadius: 3,
        pointHoverRadius: 5,
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 300
      },
      interaction: {
        intersect: false,
        mode: "index"
      },
      plugins: {
        legend: {
          display: true,
          labels: {
            color: "#b5c8bc",
            usePointStyle: true
          }
        },
        tooltip: {
          backgroundColor: "#10231d",
          titleColor: "#ffffff",
          bodyColor: "#c7d8ce"
        }
      },
      scales: {
        x: {
          ticks: {
            color: "#8ca69a",
            maxTicksLimit: 7
          },
          grid: {
            color: "rgba(255,255,255,.04)"
          }
        },
        y: {
          ticks: {
            color: "#8ca69a",
            callback: value => value + suffix
          },
          grid: {
            color: "rgba(255,255,255,.05)"
          }
        }
      }
    }
  });
}

// 5. Create charts
const moistureChart = createChart(
  "moistureChart",
  "Soil Moisture",
  moistureData,
  "#45d69a",
  "%"
);

const temperatureChart = createChart(
  "temperatureChart",
  "Temperature",
  temperatureData,
  "#fb923c",
  "°C"
);

const humidityChart = createChart(
  "humidityChart",
  "Humidity",
  humidityData,
  "#38bdf8",
  "%"
);

// 6. Update chart data
function updateCharts(data) {
  const time = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });

  labels.push(time);
  moistureData.push(Number(data.soilMoisture) || 0);
  temperatureData.push(Number(data.airTemperature) || 0);
  humidityData.push(Number(data.airHumidity) || 0);

  // Keep maximum 20 readings in this browser session
  if (labels.length > 20) {
    labels.shift();
    moistureData.shift();
    temperatureData.shift();
    humidityData.shift();
  }

  if (moistureChart) moistureChart.update();
  if (temperatureChart) temperatureChart.update();
  if (humidityChart) humidityChart.update();
}

// 7. Soil status
function getSoilStatus(value) {
  if (value < 30) return "Low moisture";
  if (value < 70) return "Moderate moisture";
  return "High moisture";
}

// 8. Update dashboard
function updateDashboard(data) {
  if (!data) return;

  const moisture = Number(data.soilMoisture);
  const airTemp = Number(data.airTemperature);
  const humidity = Number(data.airHumidity);
  const soilTemp = Number(data.soilTemperature);
  const light = Number(data.lightRaw);
  const water = Number(data.waterRaw);

  // Main values
  ui.soilMoisture.textContent =
    Number.isFinite(moisture) ? moisture : "--";

  ui.airTemperature.textContent =
    Number.isFinite(airTemp) ? airTemp : "--";

  ui.airHumidity.textContent =
    Number.isFinite(humidity) ? humidity : "--";

  ui.soilTemperature.textContent =
    Number.isFinite(soilTemp) ? soilTemp : "--";

  ui.lightRaw.textContent =
    Number.isFinite(light) ? light : "--";

  ui.waterRaw.textContent =
    Number.isFinite(water) ? water : "--";

  // Moisture status
  if (Number.isFinite(moisture)) {
    ui.soilStatus.textContent = getSoilStatus(moisture);

    ui.moistureBar.style.width =
      Math.max(0, Math.min(100, moisture)) + "%";
  }

  // Temperature and humidity bars
  if (Number.isFinite(airTemp)) {
    ui.airTempBar.style.width =
      Math.max(0, Math.min(100, airTemp * 2)) + "%";
  }

  if (Number.isFinite(humidity)) {
    ui.humidityBar.style.width =
      Math.max(0, Math.min(100, humidity)) + "%";
  }

  if (Number.isFinite(soilTemp)) {
    ui.soilTempBar.style.width =
      Math.max(0, Math.min(100, soilTemp * 2)) + "%";
  }

  // Raw sensor display bars
  if (Number.isFinite(light)) {
    ui.lightBar.style.width =
      Math.max(0, Math.min(100, (light / 4095) * 100)) + "%";
  }

  if (Number.isFinite(water)) {
    ui.waterBar.style.width =
      Math.max(0, Math.min(100, (water / 4095) * 100)) + "%";
  }

  // Device status
  const status = data.deviceStatus || "unknown";

  ui.deviceStatus.textContent = status;
  ui.deviceInfo.textContent = status;
  ui.heroStatus.textContent = "Device status: " + status;

  // Last update
  ui.lastUpdate.textContent =
    new Date().toLocaleTimeString();

  // Graphs
  updateCharts(data);
}

// 9. Firebase connection status
db.ref(".info/connected").on("value", snapshot => {
  const connected = snapshot.val();

  ui.connectionText.textContent =
    connected ? "Data received" : "Offline";

  ui.databaseInfo.textContent =
    connected ? "Connected" : "Disconnected";

  ui.connectionDot.className =
    connected ? "dot online" : "dot offline";
});

// 10. Listen for sensor data
db.ref("/sensorData").on(
  "value",
  snapshot => {
    const data = snapshot.val();

    if (data) {
      updateDashboard(data);
    } else {
      ui.heroStatus.textContent = "No sensor data";
    }
  },
  error => {
    console.error("Firebase error:", error);

    ui.connectionText.textContent = "Error";
    ui.databaseInfo.textContent = "Error";
    ui.connectionDot.className = "dot offline";
  }
);