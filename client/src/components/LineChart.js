import React, { useEffect, useState } from "react";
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
import { Line } from "react-chartjs-2";
import axios from "axios";
import moment from "moment";
import BreakdownDetails from "./BreakdownDetails";
import BreakdownPercentageModal from "./BreakdownPercentageModal";
import PieChart from "./ActiveBreakPie";

// Register required components
ChartJS.register(
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend
);

const LineChart = () => {
  const [dataPoints, setDataPoints] = useState([]);
  const [selectedBreakdown, setSelectedBreakdown] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Fetch latest data initially and update regularly
useEffect(() => {
  const fetchData = () => {
    axios.get("http://localhost:8000/api/live-data")
      .then((response) => {
        //console.log("Fetched Data:", response.data.rows);
        const fetchedData = response.data.rows;
        setDataPoints(fetchedData); // Update state with fetched rows
      })
      .catch((error) => {
        console.error("Error fetching data:", error);
      });
  };

  // Fetch data every 5 seconds
  const intervalId = setInterval(fetchData, 5000);

  // Initial fetch
  fetchData();

  // Cleanup interval on unmount
  return () => clearInterval(intervalId);
}, []);

  // Limit the data points to the latest 50 entries
  const latestDataPoints = dataPoints.slice(0, 50);


  const chartData = {
    labels: latestDataPoints.map(
      (point) => moment(point.date_time).format("HH:mm") // Example: 06 Dec 2024, 03:25 PM format("DD MMM YY, HH:mm")
    ),
    datasets: [
      {
        label: `LIVE TRANSPORT CURRENT FEED (${moment().format(
          "DD MMM YYYY"
        )})`,
        data: latestDataPoints.map((point) => point.transport_current),
        borderColor: "black",
        borderWidth: 2,
        pointBackgroundColor: latestDataPoints.map((point) =>
          point.transport_current < 4.0 || point.transport_current > 6.0
            ? "red"
            : "green"
        ),
        pointBorderColor: "",
        pointBorderWidth: 1,
        pointRadius: 3,
        pointStyle: "circle",
        fill: false,
      },
    ],
  };

  const chartData2 = {
    labels: latestDataPoints.map(
      (point) => moment(point.date_time).format("HH:mm") // Example: 06 Dec 2024, 03:25 PM
    ),
    datasets: [
      {
        label: `LIVE RETURN CURRENT FEED (${moment().format("DD MMM YYYY")})`,
        data: latestDataPoints.map((point) => point.return_current),
        borderColor: "black",
        borderWidth: 2,
        pointBackgroundColor: latestDataPoints.map((point) =>
          point.RETURN_CURRENT < 4.0 || point.return_current > 6.0
            ? "red"
            : "green"
        ),
        pointBorderColor: "",
        pointBorderWidth: 1,
        pointRadius: 3,
        pointStyle: "circle",
        fill: false,
      },
    ],
  };

  const chartData3 = {
    labels: latestDataPoints.map(
      (point) => moment(point.date_time).format("HH:mm") // Example: 06 Dec 2024, 03:25 PM
    ),
    datasets: [
      {
        label: "BREAKDOWN PREDICTION",
        //data: latestDataPoints.map((point) => point.transport_current),
        data: latestDataPoints.map((point) => point.breakdown_percentage),
        //borderColor: "black",
        borderWidth: 2,
        pointBackgroundColor: latestDataPoints.map((point) =>
          point.breakdown_percentage < 21 && point.breakdown_percentage > 60
            ? "red"
            : "green"
        ),
        pointBorderColor: "",
        pointBorderWidth: 1,
        pointRadius: 3,
        pointStyle: "circle",
        fill: false,
      },
    ],
  };

  const handlePointClick = (event, element) => {
    if (!element.length) return;
    const index = element[0].index;
    //onPointClick(latestDataPoints[index]);
    setSelectedBreakdown(latestDataPoints[index]);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  return (
    <div className="container-fluid" style={{ padding: "1rem 2rem" }}>
      {/* First row */}
      <div className="row d-flex justify-content-between">
        <div className="col-lg-6 col-md-6 col-sm-12 px-1 mb-3">
        <div className="card shadow bg-white rounded px-4">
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
                  grid: {
                    display: false,
                  },
                },
                y: {
                  title: { display: true, text: "TRANSPORT_CURRENT" },
                  min: 0.5,
                  max: 7.5,
                  ticks: {
                    stepSize: 0.5,  
                  },
                  grid: {
                    drawTicks: true,
                    color: (context) => {
                      // Highlight lines at y=4 and y=6
                      // if (
                      //   context.tick.value === 2 ||
                      //   context.tick.value === 4 ||
                      //   context.tick.value === 6
                      // ) {
                      //   return "red";
                      // }

                      if ([0.5, 4.5, 6.5].includes(context.tick.value)) {
                        return "red";
                      }
                      return "rgba(0,0,0,0.1)"; // Default grid color
                    //},
                    },
                    lineWidth: (context) => {
                      // Thicker grid lines at y=4 and y=6
                      // if (
                      //   context.tick.value === 2 ||
                      //   context.tick.value === 6
                      // ) {
                      //   return 1;
                      // }
                      if ([0.5, 4.5, 6.5].includes(context.tick.value)) {
                        return 2;
                      }
                      return 1; // Default grid line width
                    },
                  },
                },
              },
            }}
          />
        </div>
        </div>
        

            {/* style={{ height: 320, width: 730, margin: "auto" }} */}
        <div className="col-lg-6 col-md-6 col-sm-12 px-1 mb-3">
        <div className="card shadow bg-white rounded px-4">
          <Line
            data={chartData2}
            options={{
              onClick: handlePointClick,
              responsive: true,
              maintainAspectRatio: false,
              scales: {
                x: {
                  title: { display: true, text: "Time" },
                  reverse: true,
                  grid: {
                    display: false,
                  },
                },
                y: {
                  title: { display: true, text: "RETURN_CURRENT" },
                  max: 6.0,
                  grid: {
                    drawTicks: true,
                    color: (context) => {
                      if (
                        context.tick.value === 4 ||
                        context.tick.value === 6
                      ) {
                        return "red";
                      }
                    },
                    lineWidth: (context) => {
                      if (
                        context.tick.value === 4 ||
                        context.tick.value === 6
                      ) {
                        return 1;
                      }
                      return 1;
                    },
                  },
                },
              },
            }}
          />
        </div>
        </div>
      </div>

      {/* Second row width:730 height: 320,*/}


      <div className="row d-flex justify-content-between">

        {/* style={{ width: "100%", margin: "auto" }} */}
        <div className="col-lg-5 col-md-4 col-sm-12 px-1 mb-3">
          <div className="card shadow bg-white rounded px-4" style={{ height: "240px" }}>
          <Line
            data={chartData3}
            options={{
              onClick: handlePointClick,
              responsive: true,
              maintainAspectRatio: false,

              scales: {
                x: {
                  title: { display: true, text: "Time" },
                  reverse: true,
                  grid: {
                    display: false,
                  },
                },
                y: {
                  title: { display: true, text: "TRANSPORT_CURRENT" },
                  min: 10,
                  max: 100,
                  grid: {
                    drawTicks: true,
                    color: (context) => {
                      // Highlight lines at y=4 and y=6
                      if (
                        context.tick.value === 30 ||
                        context.tick.value === 60
                      ) {
                        return "red";
                      }
                    },
                    lineWidth: (context) => {
                      // Thicker grid lines at y=4 and y=6
                      if (
                        context.tick.value === 4 ||
                        context.tick.value === 6
                      ) {
                        return 1;
                      }
                      return 1; // Default grid line width
                    },
                  },
                },
              },
            }}
          />
          </div>
        </div>

        <div className="col-lg-3 col-md-4 col-sm-12 px-1 mb-3">
          <div className="card shadow bg-white rounded">
            <BreakdownPercentageModal />
          </div>
        </div>

       {/* style={{ width: "100%", margin: "auto" }} */}
        <div className="col-lg-4 col-md-4 col-sm-12 px-1 mb-3" >
          <div className="card shadow bg-white rounded px-4 py-2">
            <PieChart />
          </div>
        </div>
      </div>

      <BreakdownDetails
        breakdown={selectedBreakdown}
        showModal={showModal}
        closeModal={closeModal}
      />
    </div>
  );
};

export default LineChart;
