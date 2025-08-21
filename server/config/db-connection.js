//const mysql = require('mysql2'); // mysql xampp library
//const sql = require('mssql'); // package for SSMS
import pg from 'pg'; //pg admin 
const { Pool } = pg;

import 'dotenv/config';

const pool = new Pool({
    host: 'localhost',
    user: "postgres",
    password: "postgres",
    database: "projectdb",
    port: 5431,
});

// SQL queries for initial setup
const CREATE_FACTORIES_TABLE = `
CREATE TABLE IF NOT EXISTS factories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL,
    image_url VARCHAR(1024) NOT NULL
);`;


const CREATE_MACHINES_TABLE = `
CREATE TABLE IF NOT EXISTS machines (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    factory_id INTEGER NOT NULL REFERENCES factories(id) ON DELETE CASCADE,
    table_name VARCHAR(255) NOT NULL,
    ip_address VARCHAR(255),
    rack INTEGER,
    slot INTEGER,
    parameters JSONB,
    UNIQUE(name, factory_id)
);`;

const CREATE_SHOPS_TABLE = `
CREATE TABLE IF NOT EXISTS shops (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    factory_id INTEGER NOT NULL REFERENCES factories(id) ON DELETE CASCADE,
    UNIQUE(name, factory_id)
);
`;


// Function to create a dynamic machine table
// function getCreateMachineTableQuery(tableName, parameters) {
//     // parameters: [{ name: 'Speed', dbCode: 'spd', type: 'FLOAT' }, ...]
//     const cols = parameters.map(param => "\"" + param.dbCode + "\" " + param.type).join(', ');
//     return "CREATE TABLE IF NOT EXISTS \"" + tableName + "\" (id SERIAL PRIMARY KEY, " + cols + ");";
// }
function getCreateMachineTableQuery(tableName, parameters) {
  // parameters: [{ name: 'Speed', dbCode: 'spd', type: 'FLOAT' }, ...]
  const cols = parameters.map(param => `"${param.dbCode}" ${param.type}`).join(', ');
  return `
    CREATE TABLE IF NOT EXISTS "${tableName}" (
      id SERIAL PRIMARY KEY,
      ${cols}${cols ? ',' : ''}
      date_time TIMESTAMP WITHOUT TIME ZONE,
      breakdown_percentage REAL
    );
  `;
}




export default pool;
export { CREATE_FACTORIES_TABLE, CREATE_MACHINES_TABLE, CREATE_SHOPS_TABLE, getCreateMachineTableQuery };
