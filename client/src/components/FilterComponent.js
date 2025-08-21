import React, { useEffect, useState } from "react";
import axios from "axios";
import BreakdownModal from "./BreakModal";

const FilterComponent = () => {
  const [breakdowns, setBreakdowns] = useState([]);
  const [filteredBreakdowns, setFilteredBreakdowns] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalData, setModalData] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [totalActive, setTotalActive] = useState(0);
  const rowsPerPage = 10; // Rows per page

  // Handle search input change
  const handleSearch = (event) => {
    const searchValue = event.target.value.toLowerCase();
    setSearchTerm(searchValue);
    setFilteredBreakdowns(
      breakdowns.filter((breakdown) =>
        breakdown.date_time.toLowerCase().includes(searchValue)
      )
    );
    setCurrentPage(1); // Reset to the first page on search
  };

  // Pagination logic
  const totalPages = Math.ceil(filteredBreakdowns.length / rowsPerPage);
  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredBreakdowns.slice(indexOfFirstRow, indexOfLastRow);

  const goToPage = (page) => {
    if (page > 0 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Handle the action button click to open the modal
  const handleActionClick = (breakdown) => {
    setModalData(breakdown);
    setShowModal(true);
  };

  // Close the modal
  const closeModal = () => {
    setShowModal(false);
    setModalData(null); // Clear modal data
  };

  const handleSubmit = (isBreakdown, reason) => {
    if (modalData) {
      const url = isBreakdown
        ? `http://localhost:8000/api/actual_breakdowns`
        : `http://localhost:8000/api/breakdowns/${modalData.id}`;
  
      const payload = isBreakdown
        ? {
            breakdown_id: modalData.id,
            DATE_TIME: modalData.date_time,
            TRANSPORT_CURRENT: modalData.transport_current,
            RETURN_CURRENT: modalData.return_current,
            ACTIVE_STATUS: modalData.active_status,
            IS_BREAKDOWN: isBreakdown,
            REASON: reason,
          }
        : null;
  
      const request = isBreakdown
        ? axios.post(url, payload) // Post request with payload
        : axios.delete(url); // Delete request without payload
  
      request
        .then((response) => {
          console.log("API response:", response.data);
          setBreakdowns((prevState) =>
            prevState.filter((breakdown) => breakdown.id !== modalData.id)
          );
          closeModal(); // Close modal after successful submission
          fetchBreakdowns(); // Refresh data
          fetchTotalActive(); // Refresh totals
        })
        .catch((error) => {
          console.error("Error updating breakdowns:", error.response?.data || error.message);
        });
    }
  };
  

  const fetchBreakdowns = () => {
    axios
      .get("http://localhost:8000/api/breakdowns/active")
      .then((response) => {
        setBreakdowns(response.data.rows);
        setFilteredBreakdowns(response.data.rows);
      })
      .catch((error) => console.error("Error fetching data:", error));
  };

  const fetchTotalActive = () => {
    axios
      .get("http://localhost:8000/api/breakdowns/TotalActive")
      .then((response) => {
        console.log()
        setTotalActive(response.data.totalActive);
      })
      .catch((error) => console.error("Error fetching total active breakdowns:", error));
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchBreakdowns();
    fetchTotalActive();
  }, []);

  return (
    <div className="container-fluid d-flex flex-row align-items-center justify-content-center m-2">
      <div className="container-fluid">
        <div className="row d-flex justify-content-between align-items-center">
          <div className="col-lg-10 col-md-8 px-2">
            <h2 className="py-3">ACTIVE BREAKDOWNS</h2>
          </div>
          <div className="col-lg-2 col-md-4">
            <button type="button" className="btn btn-dark">
              <div className="spinner-grow spinner-grow-sm text-danger" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <span className="badge badge-light px-2">ACTIVE {totalActive}</span>
            </button>
          </div>
        </div>

        <input
          type="text"
          className="form-control mb-3"
          placeholder="Search by Date-Time..."
          value={searchTerm}
          onChange={handleSearch}
        />

        <div style={{ maxHeight: "400px", overflowY: "auto" }}>
          <table className="table table-striped">
            <thead>
              <tr>
                <th scope="col">INDEX</th>
                <th scope="col">Date-Time</th>
                <th scope="col">Transport Current</th>
                <th scope="col">Return Current</th>
                <th scope="col">STATUS</th>
                <th scope="col">ACTION</th>
              </tr>
            </thead>
            <tbody>
              {currentRows.map((breakdown, index) => (
                <tr key={index}>
                  <th scope="row">{indexOfFirstRow + index + 1}</th>
                  <td>{breakdown.date_time}</td>
                  <td>{breakdown.transport_current}</td>
                  <td>{breakdown.return_current}</td>
                  <td>
                    {breakdown.ACTIVE_STATUS === 1 ? (
                      <div className="spinner-grow text-danger" role="status"></div>
                    ) : (
                      "Resolved"
                    )}
                  </td>
                  <td>
                    <button
                      className="btn btn-primary"
                      onClick={() => handleActionClick(breakdown)}
                    >
                      Take Action
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <nav>
          <ul className="pagination justify-content-start mt-3">
            <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
              <button
                className="page-link"
                onClick={() => goToPage(currentPage - 1)}
              >
                Previous
              </button>
            </li>
            {Array.from({ length: totalPages }, (_, i) => (
              <li
                key={i + 1}
                className={`page-item ${currentPage === i + 1 ? "active" : ""}`}
              >
                <button className="page-link" onClick={() => goToPage(i + 1)}>
                  {i + 1}
                </button>
              </li>
            ))}
            <li
              className={`page-item ${
                currentPage === totalPages ? "disabled" : ""
              }`}
            >
              <button
                className="page-link"
                onClick={() => goToPage(currentPage + 1)}
              >
                Next
              </button>
            </li>
          </ul>
        </nav>
      </div>

      <BreakdownModal
        showModal={showModal}
        modalData={modalData}
        closeModal={closeModal}
        handleSubmit={handleSubmit}
      />
    </div>
  );
};

export default FilterComponent;
