import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import apiRouter from './routes/api';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend Vite dev server & production
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Increase JSON payload limit for camera photos & base64 canvas images
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Attach API Router
app.use('/api/v1', apiRouter);
app.use('/api', apiRouter); // Alias

// Path to compiled frontend assets
const distPath = path.resolve(process.cwd(), 'dist');

// Serve static assets if dist exists
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
}

// Fallback / root handler for SPA routing and API info
app.use((req, res, next) => {
  // If request starts with /api and wasn't handled, return 404 JSON
  if (req.path.startsWith('/api')) {
    return res.status(404).json({
      success: false,
      error: `API endpoint not found: ${req.method} ${req.path}`
    });
  }

  // If frontend build exists, serve index.html for client-side routing
  const indexPath = path.join(distPath, 'index.html');
  if (fs.existsSync(indexPath)) {
    return res.sendFile(indexPath);
  }

  // If no dist folder, show server status
  return res.json({
    name: 'Rupkala API Server',
    description: 'AI Business Manager for Local Indian Artisans',
    tagline: 'Your craft. Your voice. Your digital business.',
    version: '2.0.0',
    status: 'online',
    frontend: 'Run `npm run build` to build and serve the client app directly.',
    endpoints: {
      health: '/api/v1/health',
      products: '/api/v1/products',
      artisans: '/api/v1/artisans',
      inventory: '/api/v1/inventory',
      leads: '/api/v1/leads',
      ai_image: '/api/v1/ai/image-enhance',
      ai_voice: '/api/v1/ai/voice-to-product',
      ai_catalogue: '/api/v1/ai/generate-catalogue',
      ai_pricing: '/api/v1/ai/price-recommendation',
      ai_business: '/api/v1/ai/business-query',
      chat: '/api/v1/chat',
      admin_analytics: '/api/v1/admin/analytics'
    }
  });
});

app.listen(PORT, () => {
  console.log(`✨ [RUPKALA BACKEND] Server running on http://localhost:${PORT}`);
  console.log(`🪔 REST APIs accessible at http://localhost:${PORT}/api/v1`);
  if (fs.existsSync(distPath)) {
    console.log(`🚀 Serving Production Frontend from: ${distPath}`);
  }
});

