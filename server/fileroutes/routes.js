const express = require('express');
const router = express.Router();
const db = require('../config/db-connection');
const cors = require('cors');


router.use(cors());


// Endpoint for Active breakdowns
router.get('/api/breakdowns/active', (req, res) => {
    db.query('SELECT * FROM breakdowns WHERE active_status = 1', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Endpoint for Resolved breakdowns
router.get("/api/breakdowns/resolved", (req, res) => {
    const query = "SELECT * FROM breakdowns WHERE active_status = 0";
    db.query(query, (err, results) => {
      if (err) {
        console.error("Error fetching resolved breakdowns:", err);
        res.status(500).json({ error: "Internal server error" });
      } else {
        res.json(results);
      }
    });
  });

//update status of breakdown
// router.put("/api/breakdowns/:id/status", async (req, res) => {
//     const { id } = req.params;
//     const { status } = req.body;
  
//     try {
//       // Assuming updateBreakdownStatus is a function that updates the status in the database
//       const query = "UPDATE breakdowns SET ACTIVE_STATUS = ? WHERE id = ?";
//     db.query(query, [status, id], (err, results) => {
//       if (err) {
//         console.error("Error updating status:", err);
//         res.status(500).json({ error: "Internal server error" });
//       } else {
//         res.json(results);
//       }});

//     } catch (error) {
//       console.error("Error updating status:", error);
//       res.status(500).json({ message: "Internal server error" });
//     }
//   });


// Endpoint for fetching live data for the graph
router.get('/api/live-data', (req, res) => {
    db.query('SELECT * FROM live_data ORDER BY date_time DESC LIMIT 100', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

//Counting active breakdowns
// router.get('/api/breakdowns/TotalActive', (req, res) => {
//     db.query('SELECT COUNT(*) AS totalActive FROM breakdowns WHERE active_status = 1', (err, results) => {
//         if (err) return res.status(500).json({ error: err.message });
//         res.json({ totalActive: results[0].totalActive });
//     });
// });

router.get('/api/breakdowns/TotalActive', (req, res) => {
  db.query('SELECT COUNT(*) AS totalActive FROM breakdowns WHERE active_status = 1', (err, results) => {
      if (err) {
          return res.status(500).json({ error: err.message });
      }
      if (results && results.rows[0]) {
          res.json({ totalActive: results.rows[0].totalactive });
      } else {
          res.json({ totalActive: 0 }); // No rows found
          //console.log(results.rows[0].totalactive);
      }
  });
});



//Insert data into actual_breakdown table
router.post('/api/actual_breakdowns', async (req, res) => {
  const { breakdown_id, DATE_TIME, TRANSPORT_CURRENT, RETURN_CURRENT, ACTIVE_STATUS, IS_BREAKDOWN, REASON } = req.body;

  try {
    // Convert DATE_TIME to PostgreSQL-compatible format
    if (!DATE_TIME) {
      console.log("ERROR DATE TIME", DATE_TIME);
      throw new Error('Invalid DATE_TIME');
    }
    
    const formattedDate = new Date(DATE_TIME);
    if (isNaN(formattedDate)) {
      throw new Error('Invalid DATE_TIME format');
    }
    
    const postgresDateTime = formattedDate.toISOString().slice(0, 19).replace('T', ' '); // PostgreSQL expects ISO 8601 format

    // Prepare the insert query for the actual_breakdown table
    const queryInsert = `
      INSERT INTO actual_breakdown(breakdown_id, date_time, transport_current, return_current, active_status, is_breakdown, reason)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `;
    const values = [
      breakdown_id,
      postgresDateTime, // Use reformatted DATE_TIME
      TRANSPORT_CURRENT,
      RETURN_CURRENT,
      ACTIVE_STATUS,
      IS_BREAKDOWN,
      REASON,
    ];

    // Prepare the delete query for the breakdowns table
    const queryDelete = `
      DELETE FROM breakdowns WHERE id = $1
    `;

    // Start a transaction to ensure data consistency
    const client = await db.connect();
    try {
      await client.query('BEGIN');

      // Insert into actual_breakdowns table
      const result = await client.query(queryInsert, values);

      // If insertion is successful, delete from breakdowns table
      await client.query(queryDelete, [breakdown_id]);

      // Commit the transaction
      await client.query('COMMIT');

      res.status(201).json({ message: 'Breakdown successfully added and removed from breakdowns.', result });
    } catch (error) {
      // Rollback the transaction in case of an error
      await client.query('ROLLBACK');
      console.error('Error inserting breakdown:', error.message);
      res.status(500).json({ error: 'Internal Server Error', details: error.message });
    } finally {
      // Release the client back to the pool
      client.release();
    }
  } catch (err) {
    console.error('Error processing breakdown:', err.message);
    res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }
});


//Delete data from breakdowns table after detection
router.delete('/api/breakdowns/:id', (req, res) => {
  const id = req.params.id;
  const query = `DELETE FROM breakdowns WHERE id = $1`;
  db.query(query, [id], (err, results) => {
    if (err) return res.status(500).send(err);
    res.status(200).send({ message: "Breakdown removed successfully" });
  });
});


//Actual Breakdown data api
router.get('/api/actual_breakdowns', async (req, res) => {
  const { startDate, endDate } = req.query;

  // Ensure endDate includes the full day
  const adjustedEndDate = new Date(endDate);
  adjustedEndDate.setHours(23, 59, 59); // Set to the end of the day

  const query = `
    SELECT * 
    FROM actual_breakdown
    WHERE date_time BETWEEN $1 AND $2
  `;

  try {
    // Use the db pool to get a client and run the query
    const client = await db.connect();
    try {
      // Execute the query using the client
      const result = await client.query(query, [startDate, adjustedEndDate.toISOString()]);
      
      res.status(200).json(result.rows);  
    } catch (err) {
      console.error('Error executing query:', err.message);
      res.status(500).json({ error: 'Internal Server Error', details: err.message });
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('Error fetching breakdowns:', err.message);
    res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }
});




module.exports = router;