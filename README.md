# Web Security & Penetration Testing Demo

A fully functional, WebGoat-style interactive web application that demonstrates core web security concepts and vulnerabilities through highly visual, animated, step-by-step demos.

## Features

- **DNS Cache Poisoning Demo** - Interactive D3.js visualization
- **XSS Vulnerability Demo** - Cross-site scripting demonstrations
- **SQL Injection Demo** - SQL injection attack simulations
- **Reconnaissance Tools** - Network security tools
- **Modern UI** - Built with React, TypeScript, and Tailwind CSS

## Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Vercel Deployment

This project is configured for Vercel deployment.

### Deploy to Vercel

1. **Install Vercel CLI** (if not already installed):
   ```bash
   npm i -g vercel
   ```

2. **Deploy**:
   ```bash
   vercel
   ```

3. **For production deployment**:
   ```bash
   vercel --prod
   ```

### Environment Variables

If you need environment variables, set them in the Vercel dashboard:
- Go to your project settings
- Navigate to Environment Variables
- Add any required variables

### Build Configuration

The project uses:
- **Build Command**: `npm run build`
- **Output Directory**: `dist/public`
- **Install Command**: `npm install`
- **Framework**: Vite

### Project Structure

```
├── api/              # Vercel serverless functions
│   └── index.ts      # Main API handler
├── client/           # React frontend
├── server/           # Express server code
├── dist/             # Build output
└── vercel.json       # Vercel configuration
```

## Technologies

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS
- **Backend**: Express.js, Node.js
- **Visualization**: D3.js, Framer Motion
- **Deployment**: Vercel Serverless Functions

## License

MIT

