# ProxyBrowse - Web Proxy with Ad Blocking

A powerful web proxy application that allows users to browse any website with automatic ad blocking and privacy protection. All links within proxied websites automatically stay within the proxy environment, ensuring complete protection.

## Features

- 🛡️ **Advanced Ad Blocking**: Blocks 50+ types of ads and tracking elements
- 🌐 **Seamless Navigation**: All links automatically route through the proxy
- 🔒 **Privacy Protection**: Removes tracking scripts and analytics
- ⚡ **Fast Performance**: Optimized content delivery with caching
- 📱 **Mobile Friendly**: Responsive design for all devices
- 🎯 **Form Support**: Handle form submissions through proxy
- 🔄 **Dynamic Content**: Intercepts JavaScript-generated links

## Deployment on Vercel

### Quick Deploy

1. Fork this repository
2. Connect your GitHub account to Vercel
3. Import this project in Vercel
4. Deploy - no additional configuration needed!

### Manual Setup

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd proxybrowse
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build the project:
   ```bash
   npm run build
   ```

4. Deploy to Vercel:
   ```bash
   vercel deploy
   ```

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start development server:
   ```bash
   npm run dev
   ```

3. Open http://localhost:5000

## API Endpoints

### POST /api/proxy
Initial proxy request to process a website with ad blocking.

**Request Body:**
```json
{
  "url": "https://example.com",
  "adBlockEnabled": true,
  "javascriptEnabled": true,
  "userAgent": "chrome",
  "proxyRegion": "auto"
}
```

### GET /api/navigate?url=<encoded-url>
Navigate to a new page through the proxy while maintaining ad blocking and link interception.

## How It Works

1. **URL Processing**: When you enter a URL, the system fetches the website content
2. **Ad Blocking**: Removes ads, tracking scripts, and unwanted elements using CSS selectors
3. **Link Rewriting**: All links are rewritten to go through the proxy
4. **JavaScript Injection**: Adds client-side code to handle dynamic content and new links
5. **Resource Proxying**: Images, CSS, and other resources load through the proxy when needed

## Supported Features

- ✅ HTTP and HTTPS websites
- ✅ Static and dynamic content
- ✅ Form submissions
- ✅ Image and media content
- ✅ CSS and JavaScript resources
- ✅ Mobile responsive sites
- ✅ Social media platforms
- ✅ E-commerce sites
- ✅ News and blog sites

## Blocked Content

- Google Ads and AdSense
- Facebook tracking
- Twitter analytics
- Amazon advertising
- Outbrain and Taboola content recommendations
- Pop-ups and overlays
- Cookie banners and GDPR notices
- Tracking pixels and beacons
- Marketing automation scripts
- Analytics services (Google Analytics, etc.)

## Technology Stack

- **Frontend**: React 18 with TypeScript
- **Backend**: Node.js serverless functions
- **UI**: Tailwind CSS with shadcn/ui components
- **Parsing**: Cheerio for HTML manipulation
- **Deployment**: Vercel with edge functions

## Configuration

The application works out of the box with no configuration required. Default settings include:

- Ad blocking: Enabled
- JavaScript: Enabled
- User Agent: Chrome (latest)
- Proxy Region: Auto-select

Users can customize these settings through the settings panel in the UI.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - feel free to use this project for any purpose.

## Support

For issues and questions, please create an issue in the GitHub repository.