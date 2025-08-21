import React, { useState, useEffect } from "react";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import axios from "axios";

// Register required components
ChartJS.register(ArcElement, Tooltip, Legend);

const DoughnutChart = () => {
  const [data, setData] = useState({});
  const [totalBreakdowns, setTotalBreakdowns] = useState(0);

  const fetchBreakdownCounts = async () => {
    try {
      const response = await axios.get(
        "http://localhost:8000/api/breakdowns/TotalActive"
      );
      const { totalActive } = response.data;

      setTotalBreakdowns(totalActive || 0);
      

      // Set the chart data dynamically
      setData({
        labels:
          totalActive === 0
            ? ["No Breakdowns"]
            : ["Active Breakdowns", "Remaining"],
        datasets: [
          {
            data: totalActive === 0 ? [100] : [totalActive, 100 - totalActive], // Full green if no breakdowns
            backgroundColor:
              totalActive === 0 ? ["#28a745"] : ["#FF6384", "#EAEAEA"], // Green for no breakdowns
            hoverBackgroundColor:
              totalActive === 0 ? ["#28a745"] : ["#FF6384", "#EAEAEA"],
          },
        ],
      });
    } catch (error) {
      console.error("Error fetching breakdown counts:", error);

      setTotalBreakdowns(0);

      setData({
        labels: ["Error"],
        datasets: [
          {
            data: [100],
            backgroundColor: ["#EAEAEA"],
            hoverBackgroundColor: ["#EAEAEA"],
          },
        ],
      });
    }
  };

  useEffect(() => {
    fetchBreakdownCounts();
  }, []);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false, // Hide the legend
      },
      tooltip: {
        callbacks: {
          label: (tooltipItem) => `${tooltipItem.label}: ${tooltipItem.raw} `, // Show percentage
        },
      },
    },
    cutout: "70%",
  };

  // Custom plugin to write text inside the doughnut circle
  const centerTextPlugin = {
    id: "centerTextPlugin",
    beforeDraw(chart) {
      const ctx = chart.ctx;
      ctx.save();
      ctx.font = "bold 20px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = totalBreakdowns === 0 ? "#28a745" : "#FF6384";
      const centerX = chart.getDatasetMeta(0).data[0].x;
      const centerY = chart.getDatasetMeta(0).data[0].y;
      ctx.fillText(
        totalBreakdowns === 0 ? "No" : `${totalBreakdowns}`,
        centerX,
        centerY - 10
      );
      ctx.font = "12px Arial";
      ctx.fillText(
        totalBreakdowns === 0 ? "Breakdowns" : "Total Breakdowns",
        centerX,
        centerY + 10
      );
      ctx.restore();
    },
  };

  return (
    <div>
      <div className="d-flex flex-row justify-content-between align-items-center">
        <h4 className="px-2 py-1">ACTIVE BREAKDOWNS DETECTED</h4>
        {/* <div className={`spinner-grow ${totalBreakdowns > 0 ? "text-danger" : "text-success"}`} role="status">
          <span className="sr-only"></span>
        </div> */}

              <button type="button" class="btn btn-dark align-items-center">
                <div className={`spinner-grow spinner-grow-sm ${totalBreakdowns > 0 ? "text-danger" : "text-success"}`} role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <span class="badge badge-light px-2">ACTIVE {totalBreakdowns}</span>
              </button>

      </div>

      <div className="row h-100 align-items-center">
        {/* Chart Section */}
        <div className="col-12 d-flex justify-content-center">
          <div
            style={{ height: "150px", width: "200px", position: "relative" }}
          >
            {data.datasets ? (
              <Doughnut
                data={data}
                options={chartOptions}
                plugins={[centerTextPlugin]}
              />
            ) : (
              <p>Loading...</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoughnutChart;
