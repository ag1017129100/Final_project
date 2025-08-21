import React, { useState } from "react";

const BreakdownModal = ({ showModal, modalData, closeModal, handleSubmit }) => {
  const [isBreakdown, setIsBreakdown] = useState(null);
  const [reason, setReason] = useState("");

  if (!showModal || !modalData) return null;

  const reasons = ["Reason 1", "Reason 2", "Reason 3"]; // Example reasons

  const handleReasonChange = (e) => setReason(e.target.value);

  const handleBreakdownChange = (e) => {
    const value = e.target.value === "true";
    setIsBreakdown(value);
    if (!value) setReason(""); // Clear reason if "No-Breakdown" is selected
  };

  return (
    <div className="modal fade show" style={{ display: "block" }} tabIndex="-1">
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header bg-secondary text-white">
          < div class="spinner-grow spinner-grow-sm text-warning mx-3" role="status">
          </div>
            <h5 className="modal-title">Breakdown Details</h5>
            <button type="button" className="btn-close" onClick={closeModal}></button>
          </div>
          <div className="modal-body">
            <p><strong>Date-Time:</strong> {modalData.date_time}</p>
            <p><strong>Transport Current:</strong> {modalData.transport_current}</p>
            <p><strong>Return Current:</strong> {modalData.return_current}</p>
            <p><strong>Active Status:</strong> {modalData.active_status === 1 ? "Active" : "Resolved"}</p>
            <div className="form-group">
              <label htmlFor="breakdown-select">Is this a breakdown?</label>
              <select
                id="breakdown-select"
                className="form-control"
                value={isBreakdown === null ? "" : isBreakdown.toString()}
                onChange={handleBreakdownChange}
              >
                <option value="" disabled>
                  Select an option
                </option>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>
            {isBreakdown && (
              <div className="form-group mt-3">
                <label htmlFor="reason-select">Reason for Breakdown</label>
                <select
                  id="reason-select"
                  className="form-control"
                  value={reason}
                  onChange={handleReasonChange}
                >
                  <option value="" disabled>
                    Select a reason
                  </option>
                  {reasons.map((reasonOption, index) => (
                    <option key={index} value={reasonOption}>
                      {reasonOption}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={closeModal}>
              Close
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleSubmit(isBreakdown, reason)}
              disabled={isBreakdown === null || (isBreakdown && !reason)}
            >
              Submit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BreakdownModal;

