import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
// Import React and hooks for managing component state and lifecycle

import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
// Import Chart.js components and utilities needed to render line charts

import { Line } from "react-chartjs-2";
// Import the Line component from react-chartjs-2, a React wrapper for Chart.js

import axios from "axios";
// Import axios for making HTTP requests to the backend API

import moment from "moment";
// Import moment.js for date/time formatting

import BreakdownDetails from "../components/BreakdownDetails";
import BreakdownPercentageModal from "../components/BreakdownPercentageModal";
import PieChart from "../components/ActiveBreakPie";
// Import custom components used in the dashboard

ChartJS.register(
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend
);
// Register Chart.js components to enable chart rendering

const Dashboard = () => {
  const { machineId } = useParams();
  // Get machineId from route params

  const [dataPoints, setDataPoints] = useState([]);
  // State to hold fetched machine data rows

  const [selectedBreakdown, setSelectedBreakdown] = useState(null);
  // State to hold data for the currently selected breakdown point

  const [showModal, setShowModal] = useState(false);
  // State to control visibility of the breakdown details modal

  const [fields, setFields] = useState([]);
  // State to hold array of field names (columns) in the machine data, excluding 'id' and 'date_time'

  useEffect(() => {
    // useEffect hook to fetch machine data from backend API

    const fetchData = () => {
      // Function to fetch data from backend API
      axios.get(`http://localhost:8000/api/machines/${machineId}/data?useNames=true`)
        .then((response) => {
          const fetchedData = response.data;
          setDataPoints(fetchedData);
          if (fetchedData.length > 0) {
            // Extract all keys except 'id' and 'date_time'
            const keys = Object.keys(fetchedData[0]).filter(k => k !== "id" && k !== "date_time");
            setFields(keys);
          }
        })
        .catch((error) => {
          console.error("Error fetching data:", error);
        });
    };

    fetchData();
    // Initial fetch

    const intervalId = setInterval(fetchData, 5000);
    // Fetch data every 5 seconds to keep charts updated

    return () => clearInterval(intervalId);
    // Cleanup interval on component unmount
  }, [machineId]);

  const handlePointClick = (event, element) => {
    // Handler for when a chart point is clicked
    if (!element.length) return;
    const index = element[0].index;
    setSelectedBreakdown(dataPoints[index]);
    setShowModal(true);
  };

  const closeModal = () => {
    // Function to close the breakdown details modal
    setShowModal(false);
  };

  return (
    <div className="container-fluid" style={{ padding: "1rem 2rem" }}>
      {/* Container div with padding */}

      <div className="row">
        {/* Render a chart for each field dynamically */}
        {fields.map((field, idx) => {
          const chartData = {
            labels: dataPoints.map(point => moment(point.date_time).format("HH:mm")),
            datasets: [
              {
                label: `${field} (${moment().format("DD MMM YYYY")})`,
                data: dataPoints.map(point => point[field]),
                borderColor: "black",
                borderWidth: 2,
                pointBackgroundColor: dataPoints.map(point =>
                  point[field] < 0 ? "red" : "green"
                ),
                pointRadius: 3,
                fill: false,
              },
            ],
          };

          return (
            <div key={idx} className="col-lg-6 col-md-6 col-sm-12 px-1 mb-3">
              <div className="card shadow bg-white rounded px-4" style={{ height: "320px" }}>
                <Line
                  data={chartData}
                  options={{
                    onClick: handlePointClick,
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                      x: {
                        title: { display: true, text: "Time" },
                        reverse: true,
                        grid: { display: false },
                      },
                      y: {
                        title: { display: true, text: field },
                        grid: { drawTicks: true, color: "rgba(0,0,0,0.1)" },
                      },
                    },
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="row d-flex justify-content-between">
        {/* Breakdown percentage chart */}
        <div className="col-lg-5 col-md-4 col-sm-12 px-1 mb-3">
          <div className="card shadow bg-white rounded px-4" style={{ height: "240px" }}>
            <BreakdownPercentageModal />
          </div>
        </div>

        {/* Active breakdown pie chart */}
        <div className="col-lg-4 col-md-4 col-sm-12 px-1 mb-3">
          <div className="card shadow bg-white rounded px-4 py-2">
            <PieChart />
          </div>
        </div>
      </div>

      {/* Breakdown details modal */}
      <BreakdownDetails
        breakdown={selectedBreakdown}
        showModal={showModal}
        closeModal={closeModal}
      />
    </div>
  );
};

export default Dashboard;
