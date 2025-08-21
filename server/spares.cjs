const express = require("express");
const router = express.Router();
const db = require('./config/db-connection');

// Ensure spare_parts table exists
const CREATE_SPARE_PARTS_TABLE = `
CREATE TABLE IF NOT EXISTS spare_parts (
  id SERIAL PRIMARY KEY,
  division TEXT,
  work_center TEXT,
  area TEXT,
  category TEXT,
  machine TEXT,
  equipment_number TEXT,
  tml_part_number TEXT,
  module TEXT,
  mlfb TEXT,
  installed_qty INTEGER,
  availability INTEGER,
  location TEXT,
  contingency_plan TEXT,
  spare_type TEXT,
  ordered_quantity INTEGER,
  indent_ref_number TEXT,
  indent_status TEXT,
  entry_date DATE,
  consequences TEXT,
  unit_price NUMERIC,
  usage_make TEXT,
  criticality INTEGER
);`;

db.query(CREATE_SPARE_PARTS_TABLE).catch((err) => {
  console.error('Failed to ensure spare_parts table:', err.message);
});

// Optional seed on empty for development
async function seedIfEmpty() {
  try {
    const { rows } = await db.query('SELECT COUNT(*)::int AS count FROM spare_parts');
    const count = Array.isArray(rows) && rows[0] ? rows[0].count : 0;
    if (count === 0) {
      await db.query(
        `INSERT INTO spare_parts (
          division, work_center, area, category, machine, equipment_number,
          tml_part_number, module, mlfb, installed_qty, availability, location,
          contingency_plan, spare_type, ordered_quantity, indent_ref_number, indent_status,
          entry_date, consequences, unit_price, usage_make, criticality
        ) VALUES (
          $1,$2,$3,$4,$5,$6,
          $7,$8,$9,$10,$11,$12,
          $13,$14,$15,$16,$17,
          CURRENT_DATE,$18,$19,$20,$21
        )`,
        [
          'Division A','WC-01','Area 1','Electrical','Pump A','EQ-1001',
          'TML-1234','Module X','MLFB-77',5,2,'Rack 1',
          'Bring backup','Consumable',1,'IND-0001','Ordered',
          'Potential downtime',5000,'MakeX',2
        ]
      );
      console.log('Seeded spare_parts with 1 demo record');
    }
  } catch (e) {
    console.error('Seed check failed:', e.message);
  }
}

seedIfEmpty();

// GET all spare parts
router.get("/", async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM spare_parts ORDER BY id DESC");
    console.log(`[spares] rows=${result.rowCount}`);
    res.json(result.rows || []);
  } catch (err) {
    console.error("GET /spares error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// CREATE a spare part
router.post("/", async (req, res) => {
  const fields = Object.keys(req.body);
  const values = Object.values(req.body);
  const placeholders = fields.map((_, i) => `$${i + 1}`).join(", ");

  try {
    const result = await db.query(
      `INSERT INTO spare_parts (${fields.join(", ")}) VALUES (${placeholders}) RETURNING *`,
      values
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error("POST /spares error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// UPDATE a spare part
router.put("/:id", async (req, res) => {
  const fields = Object.keys(req.body);
  const values = Object.values(req.body);
  const updates = fields.map((key, i) => `${key} = $${i + 1}`).join(", ");

  try {
    await db.query(
      `UPDATE spare_parts SET ${updates} WHERE id = $${fields.length + 1}`,
      [...values, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error("PUT /spares error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// DELETE a spare part
router.delete("/:id", async (req, res) => {
  try {
    await db.query("DELETE FROM spare_parts WHERE id = $1", [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error("DELETE /spares error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;


