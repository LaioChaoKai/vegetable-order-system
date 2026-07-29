import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const INGREDIENTS_FILE = path.join(__dirname, 'ingredients.json');
const ORDERS_FILE = path.join(__dirname, 'orders.json');

// Helper to read JSON safely
const readJSON = (filePath, defaultData) => {
  try {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2));
      return defaultData;
    }
    const data = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err);
    return defaultData;
  }
};

// Helper to write JSON safely
const writeJSON = (filePath, data) => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error(`Error writing ${filePath}:`, err);
  }
};

// Seed initial ingredients if none exist
const defaultIngredients = [
  { id: '1', name: '山東大白菜', unit: '斤', defaultPrice: 0 },
  { id: '2', name: '蘋果', unit: '顆', defaultPrice: 0 },
  { id: '3', name: '蒜泥 (1斤包)', unit: '包', defaultPrice: 0 },
  { id: '4', name: '薑泥 (1斤包)', unit: '包', defaultPrice: 0 },
  { id: '5', name: '蔥', unit: '斤', defaultPrice: 0 },
  { id: '6', name: '老薑片', unit: '斤', defaultPrice: 0 },
  { id: '7', name: '大辣椒', unit: '斤', defaultPrice: 0 },
  { id: '8', name: '大蒜仁', unit: '斤', defaultPrice: 0 },
  { id: '9', name: '紅蔥頭片', unit: '斤', defaultPrice: 0 },
  { id: '10', name: '酸菜絲', unit: '斤', defaultPrice: 0 },
  { id: '11', name: '蒜片', unit: '斤', defaultPrice: 0 }
];

// Initialize database
let ingredients = readJSON(INGREDIENTS_FILE, defaultIngredients);
let orders = readJSON(ORDERS_FILE, []);

// --- Ingredients Routes ---
app.get('/api/ingredients', (req, res) => {
  res.json(ingredients);
});

app.post('/api/ingredients', (req, res) => {
  const { name, unit, defaultPrice } = req.body;
  if (!name || !unit) {
    return res.status(400).json({ error: 'Name and unit are required' });
  }
  const newIngredient = {
    id: Date.now().toString(),
    name,
    unit,
    defaultPrice: Number(defaultPrice) || 0
  };
  ingredients.push(newIngredient);
  writeJSON(INGREDIENTS_FILE, ingredients);
  res.status(201).json(newIngredient);
});

app.put('/api/ingredients/:id', (req, res) => {
  const { id } = req.params;
  const { name, unit, defaultPrice } = req.body;
  const index = ingredients.findIndex(i => i.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Ingredient not found' });
  }
  ingredients[index] = {
    ...ingredients[index],
    name: name || ingredients[index].name,
    unit: unit || ingredients[index].unit,
    defaultPrice: defaultPrice !== undefined ? Number(defaultPrice) : ingredients[index].defaultPrice
  };
  writeJSON(INGREDIENTS_FILE, ingredients);
  res.json(ingredients[index]);
});

app.delete('/api/ingredients/:id', (req, res) => {
  const { id } = req.params;
  ingredients = ingredients.filter(i => i.id !== id);
  writeJSON(INGREDIENTS_FILE, ingredients);
  res.status(204).end();
});

// --- Orders Routes ---
app.get('/api/orders', (req, res) => {
  res.json(orders);
});

app.get('/api/orders/:id', (req, res) => {
  const order = orders.find(o => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  res.json(order);
});

app.post('/api/orders', (req, res) => {
  const { customerName, items } = req.body;
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Order items are required' });
  }

  // Calculate estimated total based on default prices
  const orderItems = items.map(item => {
    const ing = ingredients.find(i => i.id === item.ingredientId);
    return {
      ingredientId: item.ingredientId,
      name: ing ? ing.name : item.name,
      unit: ing ? ing.unit : item.unit,
      orderedWeight: Number(item.orderedWeight) || 0,
      actualWeight: null, // to be filled during picking
      unitPrice: Number(item.unitPrice) || (ing ? ing.defaultPrice : 0),
      totalPrice: 0
    };
  });

  const newOrder = {
    id: 'ORD-' + Math.floor(100000 + Math.random() * 900000).toString(),
    customerName: customerName || '一般顧客',
    status: 'ORDERED', // ORDERED -> PICKING -> COMPLETED
    createdAt: new Date().toISOString(),
    items: orderItems,
    estimatedTotal: orderItems.reduce((acc, item) => acc + (item.orderedWeight * item.unitPrice), 0),
    finalTotal: 0
  };

  orders.push(newOrder);
  writeJSON(ORDERS_FILE, orders);
  res.status(201).json(newOrder);
});

// Update order actual weights & prices
app.put('/api/orders/:id', (req, res) => {
  const { id } = req.params;
  const { items, status } = req.body;
  const index = orders.findIndex(o => o.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const order = orders[index];

  if (items && Array.isArray(items)) {
    order.items = order.items.map(origItem => {
      const updated = items.find(i => i.ingredientId === origItem.ingredientId);
      if (updated) {
        const actualWeight = updated.actualWeight !== null ? Number(updated.actualWeight) : null;
        const unitPrice = Number(updated.unitPrice);
        const weightToUse = actualWeight !== null ? actualWeight : origItem.orderedWeight;
        return {
          ...origItem,
          actualWeight,
          unitPrice,
          totalPrice: Number((weightToUse * unitPrice).toFixed(2))
        };
      }
      return origItem;
    });
  }

  if (status) {
    order.status = status;
  } else if (order.items.every(i => i.actualWeight !== null)) {
    order.status = 'COMPLETED';
  } else {
    order.status = 'PICKING';
  }

  // Recalculate totals
  order.finalTotal = order.items.reduce((acc, item) => {
    const weightToUse = item.actualWeight !== null ? item.actualWeight : item.orderedWeight;
    return acc + (weightToUse * item.unitPrice);
  }, 0);
  
  order.finalTotal = Number(order.finalTotal.toFixed(2));

  orders[index] = order;
  writeJSON(ORDERS_FILE, orders);
  res.json(order);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
