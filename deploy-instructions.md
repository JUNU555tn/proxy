# Vercel Deployment Instructions

## Quick Deploy Steps

### Option 1: GitHub Integration (Recommended)

1. **Push to GitHub**:
   ```bash
   git add .
   git commit -m "Add Vercel deployment configuration"
   git push origin main
   ```

2. **Connect to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Sign up/login with GitHub
   - Click "Import Project"
   - Select your repository

3. **Configure Deployment**:
   - Framework Preset: **Other**
   - Root Directory: **Leave empty** (use root)
   - Build Command: **`npm run build`**
   - Output Directory: **`dist`**
   - Install Command: **`npm install`**

4. **Deploy**:
   - Click "Deploy"
   - Wait for build to complete
   - Your app will be live at `your-project-name.vercel.app`

### Option 2: Vercel CLI

1. **Install Vercel CLI**:
   ```bash
   npm i -g vercel
   ```

2. **Deploy**:
   ```bash
   vercel
   ```
   
3. **Follow the prompts**:
   - Link to existing project or create new
   - Accept default settings

## Configuration Files

The following files are configured for Vercel deployment:

- ✅ `vercel.json` - Main deployment configuration
- ✅ `api/proxy.js` - Serverless function for proxy requests
- ✅ `api/navigate.js` - Serverless function for navigation
- ✅ `public/index.html` - Static HTML entry point
- ✅ `package.json` - Build scripts ready

## Expected Result

After successful deployment:
- Main app: `https://your-project.vercel.app`
- Proxy API: `https://your-project.vercel.app/api/proxy`
- Navigation: `https://your-project.vercel.app/api/navigate`

## Troubleshooting

### If you see source code instead of the app:
1. Check build logs in Vercel dashboard
2. Ensure `npm run build` works locally
3. Verify `dist` folder is created after build
4. Check that `vercel.json` routes are correct

### If API functions don't work:
1. Check function logs in Vercel dashboard
2. Verify `api/package.json` has required dependencies
3. Test API endpoints directly in browser

### Build failures:
1. Check Node.js version compatibility
2. Ensure all dependencies are in `package.json`
3. Test build locally with `npm run build`

## Environment Variables (if needed)

If your app requires environment variables:
1. Go to Vercel dashboard → Project → Settings → Environment Variables
2. Add variables with `VITE_` prefix for frontend access
3. Redeploy to apply changes

## Domain Setup

To use a custom domain:
1. Go to Vercel dashboard → Project → Settings → Domains
2. Add your domain
3. Configure DNS records as instructed
4. SSL certificate is automatically provisioned

Your proxy application is now ready for production deployment on Vercel!