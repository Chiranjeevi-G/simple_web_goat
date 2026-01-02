# Vercel Deployment Guide

## Quick Deploy

1. **Install Vercel CLI**:
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**:
   ```bash
   vercel login
   ```

3. **Deploy**:
   ```bash
   vercel
   ```

4. **Deploy to Production**:
   ```bash
   vercel --prod
   ```

## GitHub Integration (Recommended)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Import your GitHub repository
5. Vercel will automatically detect the configuration

## Configuration

The project is pre-configured with:

- **Build Command**: `npm run build`
- **Output Directory**: `dist/public`
- **Framework**: Vite
- **Node Version**: 20.x

## Environment Variables

If your application needs environment variables:

1. Go to your Vercel project dashboard
2. Navigate to Settings → Environment Variables
3. Add your variables
4. Redeploy

## Troubleshooting

### Build Fails

- Check that all dependencies are in `package.json`
- Ensure `npm run build` works locally
- Check build logs in Vercel dashboard

### API Routes Not Working

- Ensure `api/index.ts` exists
- Check that routes are properly registered
- Verify serverless function timeout settings

### Static Files Not Loading

- Verify `dist/public` contains built files
- Check `vercel.json` rewrites configuration
- Ensure build completes successfully

## Local Testing

Test the production build locally:

```bash
npm run build
npx vercel dev
```

This will simulate the Vercel environment locally.

