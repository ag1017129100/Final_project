import React from "react";

const BreakdownDetails = ({ breakdown, showModal, closeModal }) => {
  if (!breakdown || !showModal) {
    return null;
  }

  return (
    // <div>
    //     <h2>Breakdown Details</h2>
    //     <p><strong>Date-Time:</strong> {breakdown.DATE_TIME}</p>
    //     <p><strong>Transport Current:</strong> {breakdown.TRANSPORT_CURRENT}</p>
    //     <p><strong>Return Current:</strong> {breakdown.RETURN_CURRENT}</p>
    // </div>
    <div className="modal fade show" style={{ display: "block" }} tabIndex="-1">
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Breakdown Details</h5>
            <button type="button" className="btn-close" onClick={closeModal}></button>
          </div>
          <div className="modal-body">
            <p><strong>Date-Time:</strong> {breakdown.date_time}</p>
            <p><strong>Transport Current:</strong> {breakdown.transport_current}</p>
            <p><strong>Return Current:</strong> {breakdown.return_current}</p>
        </div>
          </div>
        </div>
      </div>
  );
};

export default BreakdownDetails;
