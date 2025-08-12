#!/usr/bin/env node

// Simple build script for Vercel deployment
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('Starting build process...');

try {
  // Build the Vite app
  console.log('Building frontend...');
  execSync('npx vite build', { stdio: 'inherit' });
  
  // Ensure the build was successful
  const distDir = path.join(__dirname, 'dist');
  if (!fs.existsSync(distDir)) {
    throw new Error('Build failed - dist directory not found');
  }
  
  const indexPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexPath)) {
    throw new Error('Build failed - index.html not found in dist');
  }
  
  console.log('Build completed successfully!');
  
} catch (error) {
  console.error('Build failed:', error.message);
  process.exit(1);
}