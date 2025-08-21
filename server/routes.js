import { createServer } from "http";
import express from "express";
import { createRequire } from "module";
import multer from "multer";
import path from "path";
import fs from "fs";
import { factories, shops, machines, insertFactorySchema, insertShopSchema, insertMachineSchema } from "../shared/schema.js";

const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(app, storage) {
  // Serve static files for uploads
  const uploadsDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  
  app.use('/uploads', express.static(uploadsDir));

  // Spare parts API - mount ESM router via dynamic import
  try {
    const { default: sparesRouter } = await import('./spares.js');
    app.use('/api/spares', sparesRouter);
    console.log('[routes] Mounted /api/spares');
  } catch (e) {
    console.error('[routes] Failed to mount /api/spares:', e?.message || e);
  }

  // Factories CRUD
  app.get('/api/factories', async (req, res) => {
    try {
      const allFactories = await storage.getFactories();
      res.json(allFactories);
    } catch (error) {
      console.error('Error fetching factories:', error);
      res.status(500).json({ error: 'Failed to fetch factories' });
    }
  });

  app.post('/api/factories', upload.single('image'), async (req, res) => {
    try {
      const { name } = req.body;
      let image_url = '';
      
      if (req.file) {
        const filename = `factory_${Date.now()}_${req.file.originalname}`;
        const filepath = path.join(uploadsDir, filename);
        fs.writeFileSync(filepath, req.file.buffer);
        image_url = `/uploads/${filename}`;
      }

      const factory = await storage.createFactory({ name, image_url });
      res.status(201).json(factory);
    } catch (error) {
      console.error('Error creating factory:', error);
      res.status(500).json({ error: 'Failed to create factory' });
    }
  });

  app.put('/api/factories/:id', upload.single('image'), async (req, res) => {
    try {
      const { id } = req.params;
      const { name, image_url } = req.body;
      let finalImageUrl = image_url;
      
      if (req.file) {
        const filename = `factory_${Date.now()}_${req.file.originalname}`;
        const filepath = path.join(uploadsDir, filename);
        fs.writeFileSync(filepath, req.file.buffer);
        finalImageUrl = `/uploads/${filename}`;
      }

      const factory = await storage.updateFactory(Number(id), { name, image_url: finalImageUrl });
      res.json(factory);
    } catch (error) {
      console.error('Error updating factory:', error);
      res.status(500).json({ error: 'Failed to update factory' });
    }
  });

  app.delete('/api/factories/:id', async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteFactory(Number(id));
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting factory:', error);
      res.status(500).json({ error: 'Failed to delete factory' });
    }
  });

  // Shops CRUD
  app.get('/api/factories/:factoryId/shops', async (req, res) => {
    try {
      const { factoryId } = req.params;
      const shopsByFactory = await storage.getShopsByFactory(Number(factoryId));
      res.json(shopsByFactory);
    } catch (error) {
      console.error('Error fetching shops:', error);
      res.status(500).json({ error: 'Failed to fetch shops' });
    }
  });

  app.post('/api/shops', async (req, res) => {
    try {
      const data = insertShopSchema.parse(req.body);
      const shop = await storage.createShop(data);
      res.status(201).json(shop);
    } catch (error) {
      console.error('Error creating shop:', error);
      res.status(500).json({ error: 'Failed to create shop' });
    }
  });

  app.put('/api/shops/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const data = insertShopSchema.parse(req.body);
      const shop = await storage.updateShop(Number(id), data);
      res.json(shop);
    } catch (error) {
      console.error('Error updating shop:', error);
      res.status(500).json({ error: 'Failed to update shop' });
    }
  });

  app.delete('/api/shops/:id', async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteShop(Number(id));
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting shop:', error);
      res.status(500).json({ error: 'Failed to delete shop' });
    }
  });

  // Machines CRUD
  app.get('/api/shops/:shopId/machines', async (req, res) => {
    try {
      const { shopId } = req.params;
      const machinesByShop = await storage.getMachinesByShop(Number(shopId));
      res.json(machinesByShop);
    } catch (error) {
      console.error('Error fetching machines:', error);
      res.status(500).json({ error: 'Failed to fetch machines' });
    }
  });

  app.post('/api/factories/:factoryId/machines', upload.single('image'), async (req, res) => {
    try {
      const { factoryId } = req.params;
      const { name, shop_id, ip_address, rack, slot, parameters } = req.body;
      
      let parsedParameters = [];
      if (parameters) {
        try {
          parsedParameters = typeof parameters === 'string' ? JSON.parse(parameters) : parameters;
        } catch (e) {
          return res.status(400).json({ error: 'Invalid parameters format' });
        }
      }

      let image_url = '';
      if (req.file) {
        const filename = `machine_${Date.now()}_${req.file.originalname}`;
        const filepath = path.join(uploadsDir, filename);
        fs.writeFileSync(filepath, req.file.buffer);
        image_url = `/uploads/${filename}`;
      }

      const machine = await storage.createMachine({
        name,
        factory_id: Number(factoryId),
        shop_id: Number(shop_id),
        ip_address,
        rack,
        slot,
        parameters: parsedParameters,
        image_url,
      });
      
      res.status(201).json(machine);
    } catch (error) {
      console.error('Error creating machine:', error);
      res.status(500).json({ error: 'Failed to create machine' });
    }
  });

  app.put('/api/machines/:id', upload.single('image'), async (req, res) => {
    try {
      const { id } = req.params;
      const { name, ip_address, rack, slot, parameters, image_url } = req.body;
      
      let parsedParameters;
      if (parameters) {
        try {
          parsedParameters = typeof parameters === 'string' ? JSON.parse(parameters) : parameters;
        } catch (e) {
          return res.status(400).json({ error: 'Invalid parameters format' });
        }
      }

      let finalImageUrl = image_url;
      if (req.file) {
        const filename = `machine_${Date.now()}_${req.file.originalname}`;
        const filepath = path.join(uploadsDir, filename);
        fs.writeFileSync(filepath, req.file.buffer);
        finalImageUrl = `/uploads/${filename}`;
      }

      const machine = await storage.updateMachine(Number(id), {
        name,
        ip_address,
        rack,
        slot,
        parameters: parsedParameters,
        image_url: finalImageUrl,
      });
      
      res.json(machine);
    } catch (error) {
      console.error('Error updating machine:', error);
      res.status(500).json({ error: 'Failed to update machine' });
    }
  });

  app.delete('/api/machines/:id', async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteMachine(Number(id));
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting machine:', error);
      res.status(500).json({ error: 'Failed to delete machine' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}