// const express = require('express');
// const express = require('express');
// const express = require('express');
// const express = require('express');
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('./config/db-connection');
const {
  CREATE_FACTORIES_TABLE,
  CREATE_MACHINES_TABLE,
  CREATE_SHOPS_TABLE,
  getCreateMachineTableQuery
} = require('./config/db-connection');

const router = express.Router();

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads', 'factories');
fs.mkdirSync(uploadDir, { recursive: true });

// Multer setup for image uploads
// Use memory storage for direct binary upload
const upload = multer();

// Initialize tables if not exist
// Removed separate import of CREATE_SHOPS_TABLE

(async () => {
  await db.query(CREATE_FACTORIES_TABLE);
  await db.query(CREATE_MACHINES_TABLE);
  await db.query(CREATE_SHOPS_TABLE);
})();

// --- FACTORIES CRUD ---

// Get all factories
router.get('/factories', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM factories ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get a single factory by ID
router.get('/factories/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM factories WHERE id=$1', [id]);
    if (!result.rows.length) {
      return res.status(404).json({ error: 'Factory not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get shops by factory
router.get('/factories/:factoryId/shops', async (req, res) => {
  try {
    const { factoryId } = req.params;
    const result = await db.query('SELECT * FROM shops WHERE factory_id=$1 ORDER BY id', [factoryId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a factory
router.post('/factories', upload.single('image'), async (req, res) => {
  try {
    const { name } = req.body;
    const image_url = req.file ? `/uploads/factories/${req.file.filename}` : '';
    const result = await db.query(
      'INSERT INTO factories (name, image_url) VALUES ($1, $2) RETURNING *',
      [name, image_url]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update a factory
router.put('/factories/:id', upload.single('image'), async (req, res) => {
  try {
    const { name } = req.body;
    const { id } = req.params;
    let image_url = req.body.image_url;
    if (req.file) {
      image_url = `/uploads/factories/${req.file.filename}`;
    }
    const result = await db.query(
      'UPDATE factories SET name=$1, image_url=$2 WHERE id=$3 RETURNING *',
      [name, image_url, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a factory
router.delete('/factories/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM factories WHERE id=$1', [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- MACHINES CRUD ---

router.get('/factories/:factoryId/machines', async (req, res) => {
  try {
    const { factoryId } = req.params;
    const result = await db.query('SELECT * FROM machines WHERE factory_id=$1 ORDER BY id', [factoryId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/machines/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM machines WHERE id=$1', [id]);
    if (!result.rows.length) {
      return res.status(404).json({ error: 'Machine not found' });
    }
    
    const machine = result.rows[0];
    res.json(machine);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a machine (and its dynamic table)
// const path = require('path');
// const fs = require('fs');

router.post('/factories/:factoryId/machines', upload.single('image'), async (req, res) => {
  try {
    const { factoryId } = req.params;
    const { name, ip_address, rack, slot, shop_id } = req.body;
    let parameters = req.body.parameters;

    // Debug log for full request body
    console.log('Received machine creation request:', {
      name, ip_address, rack, slot, shop_id, parameters, hasImage: !!req.file
    });

    // Validate shop_id
    if (shop_id === undefined || shop_id === null || shop_id === '' || isNaN(Number(shop_id))) {
      console.error('Invalid shop_id:', shop_id, 'Full request body:', req.body);
      return res.status(400).json({
        error: 'shop_id is required and must be a valid integer',
        received: req.body
      });
    }

    // Parse parameters if sent as string
    if (typeof parameters === 'string') {
      try {
        parameters = JSON.parse(parameters);
      } catch (e) {
        console.error('Error parsing parameters JSON:', parameters);
        return res.status(400).json({ error: 'Parameters must be a valid JSON array' });
      }
    }

    // Validate parameters structure
    if (!parameters || !Array.isArray(parameters)) {
      console.error('Invalid parameters array:', parameters);
      return res.status(400).json({ error: 'Parameters must be an array' });
    }
    for (const param of parameters) {
      if (!param.name || !param.dbCode || !param.type) {
        console.error('Invalid parameter object:', param);
        return res.status(400).json({ error: 'Each parameter must have name, dbCode, and type' });
      }
    }
    const dbCodes = parameters.map(p => String(p.dbCode).trim());
    if (dbCodes.length !== new Set(dbCodes).size) {
      console.error('Duplicate dbCodes found:', dbCodes);
      return res.status(400).json({ error: 'Duplicate dbCodes are not allowed' });
    }
    for (const param of parameters) {
      if (!/^[a-zA-Z0-9_.]+$/.test(String(param.dbCode).trim())) {
        console.error('Invalid dbCode format:', param.dbCode);
        return res.status(400).json({ error: 'DB codes can only contain letters, numbers, underscores, and periods' });
      }
    }

    // Sanitize table name
    const tableName = `machine_${name.toLowerCase().replace(/[^a-z0-9_]/g, '_')}`;
    const createTableQuery = getCreateMachineTableQuery(tableName, parameters);
    await db.query(createTableQuery);

    // Save image file if present
    let imageUrl = '';
    if (req.file) {
      const uploadsDir = path.join(__dirname, '..', 'frontend', 'public', 'machines');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      const filename = `${Date.now()}_${req.file.originalname}`;
      const filepath = path.join(uploadsDir, filename);
      fs.writeFileSync(filepath, req.file.buffer);
      imageUrl = `/machines/${filename}`;
      console.log('Saved machine image file:', filepath, 'URL:', imageUrl);
    }

    // Insert into machines table with image URL
    const result = await db.query(
      'INSERT INTO machines (name, factory_id, shop_id, table_name, ip_address, rack, slot, parameters, image_url) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *',
      [name, factoryId, Number(shop_id), tableName, ip_address, rack, slot, JSON.stringify(parameters), imageUrl]
    );

    res.status(201).json({
      ...result.rows[0],
      parameters: parameters
    });
  } catch (err) {
    console.error('Error creating machine and table:', err);
    res.status(500).json({ error: err.message });
  }
});

// Update a machine (and alter dynamic table columns if parameters change)
router.put('/machines/:id', upload.single('image'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, ip_address, rack, slot, parameters } = req.body;

    // Get current machine info
    const currentMachine = await db.query('SELECT * FROM machines WHERE id=$1', [id]);
    if (!currentMachine.rows.length) {
      return res.status(404).json({ error: 'Machine not found' });
    }

    const machine = currentMachine.rows[0];
    const tableName = machine.table_name;

    // Save image file if present
    let imageUrl = machine.image_url;
    if (req.file) {
      const uploadsDir = path.join(__dirname, '..', 'frontend', 'public', 'machines');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      const filename = `${Date.now()}_${req.file.originalname}`;
      const filepath = path.join(uploadsDir, filename);
      fs.writeFileSync(filepath, req.file.buffer);
      imageUrl = `/machines/${filename}`;
      console.log('Saved machine image file:', filepath, 'URL:', imageUrl);
    }

    // Update basic machine info including image_url
    await db.query(
      'UPDATE machines SET name=$1, ip_address=$2, rack=$3, slot=$4, image_url=$5 WHERE id=$6',
      [name, ip_address, rack, slot, imageUrl, id]
    );

    // If parameters are provided, update the table structure
    if (parameters && Array.isArray(parameters)) {
      // Validate parameters structure
      for (const param of parameters) {
        if (!param.name || !param.dbCode || !param.type) {
          return res.status(400).json({ error: 'Each parameter must have name, dbCode, and type' });
        }
      }

      // Check for duplicate dbCodes
      const dbCodes = parameters.map(p => String(p.dbCode).trim());
      if (dbCodes.length !== new Set(dbCodes).size) {
        return res.status(400).json({ error: 'Duplicate dbCodes are not allowed' });
      }

      // Validate dbCode format (alphanumeric, underscore, and period only)
      for (const param of parameters) {
        if (!/^[a-zA-Z0-9_.]+$/.test(String(param.dbCode).trim())) {
          return res.status(400).json({ error: 'DB codes can only contain letters, numbers, underscores, and periods' });
        }
      }

      // Get current parameters from database
      const currentParams = machine.parameters || [];

      // Find columns to add, drop, or alter
      const newDbCodes = parameters.map(p => p.dbCode);
      const oldDbCodes = currentParams.map(p => p.dbCode);

      // Add new columns
      for (const param of parameters) {
        if (!oldDbCodes.includes(param.dbCode)) {
          await db.query(`ALTER TABLE "${tableName}" ADD COLUMN "${param.dbCode.replace(/\./g, '_')}" ${param.type}`);
        }
      }
      // Drop removed columns
      for (const param of currentParams) {
        if (!newDbCodes.includes(param.dbCode)) {
          await db.query(`ALTER TABLE "${tableName}" DROP COLUMN "${param.dbCode.replace(/\./g, '_')}"`);
        }
      }
      // Alter changed types
      for (const param of parameters) {
        const old = currentParams.find(p => p.dbCode === param.dbCode);
        if (old && old.type !== param.type) {
          await db.query(`ALTER TABLE "${tableName}" ALTER COLUMN "${param.dbCode.replace(/\./g, '_')}" TYPE ${param.type}`);
        }
      }

      // Update parameters JSON in machines table
      await db.query(
        'UPDATE machines SET parameters=$1 WHERE id=$2',
        [JSON.stringify(parameters), id]
      );
    }

    // Return updated machine with parameters
    const updatedMachine = await db.query('SELECT * FROM machines WHERE id=$1', [id]);
    const updatedParameters = updatedMachine.rows[0].parameters || [];

    res.json({
      ...updatedMachine.rows[0],
      parameters: updatedParameters
    });
  } catch (err) {
    console.error('Error updating machine:', err);
    res.status(500).json({ error: err.message });
  }
});

// Delete a machine (and its dynamic table)
router.delete('/machines/:id', async (req, res) => {
  try {
    const { id } = req.params;
    // Get table name
    const result = await db.query('SELECT table_name FROM machines WHERE id=$1', [id]);
    if (result.rows.length) {
      const tableName = result.rows[0].table_name;
      await db.query(`DROP TABLE IF EXISTS "${tableName}"`);
    }
    await db.query('DELETE FROM machines WHERE id=$1', [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- DYNAMIC MACHINE TABLE DATA ---

// Get all data for a machine's table
router.get('/machines/:id/data', async (req, res) => {
  try {
    const { id } = req.params;
    let { useNames = 'false' } = req.query; // Query parameter to return human-readable names
    console.log('useNames query param:', useNames);
    useNames = useNames.toLowerCase();
    
    const result = await db.query('SELECT table_name, parameters FROM machines WHERE id=$1', [id]);
    if (!result.rows.length) return res.status(404).json({ error: 'Machine not found' });
    
    const machine = result.rows[0];
    const tableName = machine.table_name;
    const parameters = machine.parameters || [];
    
    const data = await db.query(`SELECT * FROM "${tableName}" ORDER BY id`);
    
    if (useNames === 'true') {
      // Create a mapping from dbCode to name
      const dbCodeToName = {};
      parameters.forEach(param => {
        dbCodeToName[String(param.dbCode)] = param.name;
      });
      
      // Transform data to use human-readable names
      const transformedData = data.rows.map(row => {
        const newRow = { id: row.id };
        Object.keys(row).forEach(key => {
          if (key !== 'id') {
            // Find the original dbCode by matching the column name (with underscores) to dbCode (with periods)
            const originalDbCode = parameters.find(p => p.dbCode === key)?.dbCode;
            const humanName = originalDbCode ? dbCodeToName[originalDbCode] : key;
            newRow[humanName] = row[key];
          }
        });
        return newRow;
      });
      
      res.json(transformedData);
    } else {
      res.json(data.rows);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add data to a machine's table
router.post('/machines/:id/data', async (req, res) => {
  try {
    const { id } = req.params;
    const { values } = req.body; // { dbCode1: value1, dbCode2: value2, ... }
    const result = await db.query('SELECT table_name, parameters FROM machines WHERE id=$1', [id]);
    if (!result.rows.length) return res.status(404).json({ error: 'Machine not found' });
    
    const machine = result.rows[0];
    const tableName = machine.table_name;
    const parameters = machine.parameters || [];
    
    // Validate that all provided values correspond to valid dbCodes
    const validDbCodes = parameters.map(p => String(p.dbCode));
    const providedDbCodes = Object.keys(values);
    
    for (const dbCode of providedDbCodes) {
      if (!validDbCodes.includes(dbCode)) {
        return res.status(400).json({ error: `Invalid dbCode: ${dbCode}` });
      }
    }
    
    // Build insert query - convert periods to underscores for column names
    const keys = Object.keys(values);
    const vals = Object.values(values);
    const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');
    const query = `INSERT INTO "${tableName}" (${keys.map(k => `"${k.replace(/\./g, '_')}"`).join(', ')}) VALUES (${placeholders}) RETURNING *`;
    const insertResult = await db.query(query, vals);
    res.status(201).json(insertResult.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Edit a data row in a machine's table
router.put('/machines/:id/data/:rowId', async (req, res) => {
  try {
    const { id, rowId } = req.params;
    const { values } = req.body;
    const result = await db.query('SELECT table_name FROM machines WHERE id=$1', [id]);
    if (!result.rows.length) return res.status(404).json({ error: 'Machine not found' });
    const tableName = result.rows[0].table_name;
    const keys = Object.keys(values);
    const vals = Object.values(values);
    const setClause = keys.map((k, i) => `"${k.replace(/\./g, '_')}"=$${i + 1}`).join(', ');
    const query = `UPDATE "${tableName}" SET ${setClause} WHERE id=$${keys.length + 1} RETURNING *`;
    const updateResult = await db.query(query, [...vals, rowId]);
    res.json(updateResult.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// Delete a data row in a machine's table
router.delete('/machines/:id/data/:rowId', async (req, res) => {
  try {
    const { id, rowId } = req.params;
    const result = await db.query('SELECT table_name FROM machines WHERE id=$1', [id]);
    if (!result.rows.length) return res.status(404).json({ error: 'Machine not found' });
    const tableName = result.rows[0].table_name;
    await db.query(`DELETE FROM "${tableName}" WHERE id=$1`, [rowId]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/machines', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM machines ORDER BY id');
    // Convert image buffer to base64 data URL string
    const machines = result.rows.map(machine => {
      let imageDataUrl = '';
      if (machine.image) {
        const base64 = machine.image.toString('base64');
        imageDataUrl = `data:image/jpeg;base64,${base64}`;
      }
      return {
        ...machine,
        image: imageDataUrl
      };
    });
    res.json(machines);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
