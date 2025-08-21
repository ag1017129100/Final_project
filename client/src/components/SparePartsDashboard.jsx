import React from "react";
import { Pie } from "react-chartjs-2";
import { Card, Row, Col } from "react-bootstrap";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const SparePartsDashboard = ({ spares }) => {
  const criticalParts = spares.filter((spare) => spare.criticality > 1);
  const criticalAvailable = criticalParts.filter((spare) => spare.availability >= 1).length;
  const criticalNotAvailable = criticalParts.filter((spare) => spare.availability < 1).length;
  const nonCriticalParts = spares.filter((spare) => spare.criticality <= 1).length;

  const criticalityData = {
    labels: ["Critical - Available", "Critical - Not Available", "Non-Critical"],
    datasets: [
      {
        label: "Criticality",
        data: [criticalAvailable, criticalNotAvailable, nonCriticalParts],
        backgroundColor: [
          "#1e3a8a", // dark blue
          "#dc2626", // red
          "#fbbf24", // yellow
        ],
        borderColor: [
          "#fff",
          "#fff",
          "#fff",
        ],
        borderWidth: 2,
      },
    ],
  };

  const areaCounts = {};
  spares.forEach((spare) => {
    const area = spare.area || "Unknown";
    areaCounts[area] = (areaCounts[area] || 0) + 1;
  });

  const areaData = {
    labels: Object.keys(areaCounts),
    datasets: [
      {
        label: "Area Distribution",
        data: Object.values(areaCounts),
        backgroundColor: [
          "#0ea5e9", // blue
          "#f43f5e", // pink
          "#22c55e", // green
          "#eab308", // gold
          "#a21caf", // purple
          "#f59e42", // orange
          "#64748b", // slate
          "#d97706", // amber
          "#be185d", // magenta
          "#2563eb", // indigo
        ],
        borderColor: "#fff",
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    // Prevent oversized charts on very wide screens
    maintainAspectRatio: true,
    aspectRatio: 1,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          color: "#fff",
          font: {
            size: 16,
            weight: "bold",
          },
          boxWidth: 12,
          boxHeight: 12,
        },
      },
      tooltip: {
        enabled: true,
        backgroundColor: "#1e293b",
        titleColor: "#fff",
        bodyColor: "#fff",
        borderColor: "#fff",
        borderWidth: 1,
        callbacks: {
          label: function (context) {
            const label = context.label || "";
            const value = context.parsed || 0;
            return `${label}: ${value}`;
          },
        },
      },
    },
    animation: {
      animateRotate: true,
      animateScale: true,
    },
    hoverOffset: 15,
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full justify-items-center mx-auto max-w-6xl">
      <div className="glass-card rounded-2xl p-3 overflow-hidden flex flex-col items-center justify-center w-full max-w-[420px]">
        <div className="text-white font-semibold mb-2 text-center">Criticality Overview</div>
        <div className="w-full flex justify-center items-center" style={{ minHeight: 180 }}>
          <div className="w-full mx-auto" style={{ maxWidth: 300 }}>
            <Pie data={criticalityData} options={options} />
          </div>
        </div>
      </div>
      <div className="glass-card rounded-2xl p-3 overflow-hidden flex flex-col items-center justify-center w-full max-w-[420px]">
        <div className="text-white font-semibold mb-2 text-center">Area Distribution</div>
        <div className="w-full flex justify-center items-center" style={{ minHeight: 180 }}>
          <div className="w-full mx-auto" style={{ maxWidth: 300 }}>
            <Pie data={areaData} options={options} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SparePartsDashboard;

