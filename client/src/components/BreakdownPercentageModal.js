import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BreakdownPercentageModal = () => {
  const [predictedValue, setPredictedValue] = useState(null);

  useEffect(() => {
    const fetchPredictedValue = async () => {
      try {
        const response = await axios.get('http://localhost:5000/predict');
        //console.log(response.data[0].breakdown_percentage);
        if (response.data && response.data[0].breakdown_percentage !== undefined) {
          setPredictedValue(response.data[0].breakdown_percentage);
        } 
        // else {
        //   setPredictedValue((Math.random() * 30).toFixed(2)); // Random fallback value
        // }
      } catch (error) {
        console.error('Error fetching predicted value:', error);
        //setPredictedValue((Math.random() * 30).toFixed(0)); // Random fallback value
      }
    };

    // Fetch the predicted value every 5 seconds
    const interval = setInterval(fetchPredictedValue, 5000);
    
    // Cleanup interval on component unmount
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="container-fluid">
      <div className="modal-content text-center">
        <div className="header text-center py-2">
          <h2 className="title tracking-widest">Breakdown Chances</h2>
        </div>
        <div className="modal-body py-5">
          <h1 style={{
            fontSize:"4.1vmax",
            color: predictedValue !== null ? (predictedValue < 50 ? "orange" : "#b50000") : "black"
            }}>{predictedValue !== null ? `${predictedValue}%` : 'Loading...'}</h1>
        </div>
      </div>
    </div>
  );
};

export default BreakdownPercentageModal;
