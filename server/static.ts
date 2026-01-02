import express, { type Express } from "express";
import fs from "fs";
import path from "path";

export function serveStatic(app: Express) {
  // In Vercel, static files are served from dist/public
  // In local dev, they're in dist/public
  const distPath = process.env.VERCEL 
    ? path.resolve(process.cwd(), "dist", "public")
    : path.resolve(__dirname, "..", "dist", "public");
    
  if (!fs.existsSync(distPath)) {
    console.warn(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
    // In Vercel, static files might be served automatically
    app.use("*", (_req, res) => {
      res.status(404).json({ error: "Build not found. Please run npm run build first." });
    });
    return;
  }

  app.use(express.static(distPath, { maxAge: "1y", etag: true }));

  // fall through to index.html if the file doesn't exist (SPA routing)
  app.use("*", (_req, res) => {
    const indexPath = path.resolve(distPath, "index.html");
    if (fs.existsSync(indexPath)) {
      res.sendFile(indexPath);
    } else {
      res.status(404).json({ error: "index.html not found" });
    }
  });
}
