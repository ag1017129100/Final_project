const express = require('express');
const http = require('http');
//const { Server } = require('socket.io');
const { generateLiveData } = require('./data');
const db = require('./config/db-connection');
const cors = require('cors');
const bodyparser = require('body-parser');
const fileRoutes = require('./fileroutes/routes');
const ort = require("onnxruntime-node");
const socketIo = require("socket.io");
const { log } = require('console');
const factoriesRouter = require('./factories');

const sparesRouter = require('./spares');
const shopsRouter = require('./shops');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, { cors: { origin: "*" } });

// Log all incoming requests
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Serve client files
app.use(express.static('../client/build'));
app.use(cors());
app.use(bodyparser.json());

app.use('/api', shopsRouter);
app.use('/api', factoriesRouter);
app.use('/api/spares', sparesRouter);
app.use('/', fileRoutes);

app.post('/api/shops/test', (req, res) => {
  res.json({ message: 'Test route works' });
});

const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
require('dotenv').config();

(async () => {
  try {
    await db.query('SELECT 1');
    console.log('DB Connected');
  } catch (err) {
    console.error('Database connection failed:', err);
    process.exit(1);
  }
})();

// setInterval(() => {
//     const data = generateLiveData();
//     // console.log('Generated data:', data);

//     const query = `INSERT INTO live_data (DATE_TIME, TRANSPORT_CURRENT, RETURN_CURRENT, breakdown_percentage) VALUES ($1, $2, $3, $4)`;
//     const params = [data.DATE_TIME, data.TRANSPORT_CURRENT, data.RETURN_CURRENT, 20];
//     const params1 = [data.DATE_TIME, data.TRANSPORT_CURRENT, data.RETURN_CURRENT];

//     db.query(query, params, (err, results) => {
//         if (err) {
//             console.error('Error inserting data:', err);
//         } 
//         // else {
//         //     console.log('Inserted data:', data);
//         // }
//     });
//     if (data.TRANSPORT_CURRENT < 5.0 || data.TRANSPORT_CURRENT > 6.0) {
//         const breakdownQuery = `INSERT INTO breakdowns (DATE_TIME, TRANSPORT_CURRENT, RETURN_CURRENT) VALUES ($1, $2, $3)`;
//         db.query(breakdownQuery, params1, (err) => {
//             if (err) {
//                 console.error('Error inserting breakdown:', err);
//             } 
//             // else {
//             //     console.log('Inserted breakdown:', data);
//             // }
//         });
//     }
    
// }, 5000);

const PORT = process.env.PORT || 8000;

server.listen(PORT, () => {
  console.log(`Server running on PORT:${PORT}`);
});
