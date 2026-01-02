import type { VercelRequest, VercelResponse } from '@vercel/node';
import serverless from 'serverless-http';
import express from 'express';
import { registerRoutes } from '../server/routes';
import { serveStatic } from '../server/static';

// Create Express app
const app = express();

app.use(
  express.json({
    verify: (req, _res, buf) => {
      (req as any).rawBody = buf;
    },
  }),
);

app.use(express.urlencoded({ extended: false }));

// Request logging
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (req.path.startsWith('/api')) {
      console.log(`${req.method} ${req.path} ${res.statusCode} in ${duration}ms`);
    }
  });
  next();
});

// Register routes
let routesInitialized = false;
let initializationPromise: Promise<void> | null = null;

async function initializeRoutes() {
  if (routesInitialized) return;
  if (initializationPromise) return initializationPromise;
  
  initializationPromise = (async () => {
    const httpServer = {} as any; // Dummy for Vercel
    await registerRoutes(httpServer, app);
    
    // Error handler
    app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || 'Internal Server Error';
      res.status(status).json({ message });
    });

    // Serve static files
    serveStatic(app);
    
    routesInitialized = true;
  })();
  
  return initializationPromise;
}

// Create serverless handler
let handler: ReturnType<typeof serverless> | null = null;

function getHandler() {
  if (!handler) {
    handler = serverless(app, {
      binary: ['image/*', 'font/*'],
    });
  }
  return handler;
}

export default async function (req: VercelRequest, res: VercelResponse) {
  // Ensure routes are initialized
  await initializeRoutes();
  
  // Get or create handler
  const serverlessHandler = getHandler();
  
  return serverlessHandler(req, res);
}
