import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { Line } from "react-chartjs-2";
import "bootstrap/dist/css/bootstrap.min.css";
import moment from "moment";

const PastBreakdown = () => {
  const [breakdowns, setBreakdowns] = useState([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [graphData, setGraphData] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 5; // Number of rows per page

  const fetchBreakdowns = useCallback(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get("http://localhost:8000/api/actual_breakdowns", {
          params: { startDate, endDate },
        });
        console.log(response.data.rows);
        setBreakdowns(response.data);
        generateGraphData(response.data);
      } catch (error) {
        console.error("Error fetching breakdowns:", error);
      }
    };

    fetchData();
  }, [startDate, endDate]);

  // Set default date range to the last 7 days
  useEffect(() => {
    const currentDate = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(currentDate.getDate() - 7);

    setStartDate(sevenDaysAgo.toISOString().split("T")[0]); // Format: YYYY-MM-DD
    setEndDate(currentDate.toISOString().split("T")[0]); // Format: YYYY-MM-DD
  }, []);

  useEffect(() => {
    if (startDate && endDate) {
      fetchBreakdowns();
    }
  }, [startDate, endDate, fetchBreakdowns]);

  // const fetchBreakdowns = async () => {
  //   try {
  //     const response = await axios.get("http://localhost:8000/api/actual_breakdowns", {
  //       params: { startDate, endDate },
  //     });
  //     setBreakdowns(response.data);
  //     generateGraphData(response.data);
  //   } catch (error) {
  //     console.error("Error fetching breakdowns:", error);
  //   }
  // };

  const generateGraphData = (data) => {
    const breakdownCountByDate = {};

    data.forEach((breakdown) => {
      //const date = new Date(breakdown.DATE_TIME).toLocaleDateString();
      const date = moment(breakdown.date_time).format("DD-MM-YY");
      breakdownCountByDate[date] = (breakdownCountByDate[date] || 0) + 1;
    });

    const labels = Object.keys(breakdownCountByDate);
    const counts = Object.values(breakdownCountByDate);

    setGraphData({
      labels,
      datasets: [
        {
          label: "Total Breakdowns",
          data: counts,
          fill: false,
          backgroundColor: "white", //rgba(75, 192, 192, 0.6)
          borderColor: "rgba(241, 90, 34)", //rgba(75, 192, 192, 1)
        },
      ],
    });
  };

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Pagination logic
  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = breakdowns.slice(indexOfFirstRow, indexOfLastRow);
  const totalPages = Math.ceil(breakdowns.length / rowsPerPage);

  return (
    <div className="container-fluid mt-4">
      <div className="">
      <h3 className="text-center">Past Breakdowns</h3>
      <div className="row my-4 d-flex justify-content-center">
        <div className="col-lg-4 col-md-4 col-sm-4">
          <label htmlFor="startDate">Start Date</label>
          <input
            type="date"
            id="startDate"
            className="form-control"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div className="col-lg-4 col-md-4 col-sm-4">
          <label htmlFor="endDate">End Date</label>
          <input
            type="date"
            id="endDate"
            className="form-control"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        <div className="col-lg-2 col-md-2 col-sm-2 d-flex align-items-end">
          <button className="btn btn-primary w-100" onClick={fetchBreakdowns}>
            Filter
          </button>
        </div>
      </div>

      <div className="row d-flex justify-content-center">
        <div className="col-lg-6 col-md-6 col-sm-6">
          
            <div style={{ maxHeight: "400px", overflowY: "auto" }}>
              <h5 className="">Breakdown Details</h5>
              <table className="table table-bordered table-hover">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Date-Time</th>
                    <th>Transport Current</th>
                    <th>Return Current</th>
                    {/* <th>Status</th> */}
                    <th>Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {currentRows.map((breakdown) => (
                    <tr key={breakdown.breakdown_id}>
                      <td>{breakdown.breakdown_id}</td>
                      <td>{new Date(breakdown.date_time).toLocaleString()}</td>
                      <td>{breakdown.transport_current}</td>
                      <td>{breakdown.return_current}</td>
                      {/* <td>{breakdown.ACTIVE_STATUS === 1 ? "Active" : "Resolved"}</td> */}
                      <td>{breakdown.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="d-flex justify-content-between">
                <button
                  className="btn btn-sm btn-secondary"
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>
                <span>Page {currentPage} of {totalPages}</span>
                <button
                  className="btn btn-sm btn-secondary"
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>
              </div>
            </div>
         
        </div>

        <div className="col-lg-4 col-md-6 col-sm-6">
            <div className="d-flex flex-column align-items-center justify-content-center">
              <h5 className="">Breakdowns Over Time</h5>
              {graphData.labels && graphData.labels.length > 0 ? (
                <Line data={graphData} 
                options={{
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
                          min: 0,
                          max: 16,
                          grid: {
                            display:false,
                          },
                        },
                      }
                }}
                />
              ) : (
                <p className="text-center">No data available for the selected date range.</p>
              )}
            </div>
          
        </div>
      </div>
      </div>
    </div>
  );
};

export default PastBreakdown;
