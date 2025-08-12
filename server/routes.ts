import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { proxyRequestSchema } from "@shared/schema";
import * as cheerio from "cheerio";

// Enhanced ad blocking selectors - common ad and tracking elements
const AD_SELECTORS = [
  // Basic ad classes
  '.ad', '.ads', '.advertisement', '.banner-ad', '.advert',
  '[class*="ad-"]', '[id*="ad-"]', '[class*="ads-"]', '[id*="ads-"]',
  '[class*="advert"]', '[id*="advert"]',
  
  // Google Ads
  '.google-ads', '.adsense', '.adnxs', '.doubleclick', '.gpt-ad',
  'ins.adsbygoogle', '.adsbygoogle',
  
  // Sponsored content
  '[class*="sponsored"]', '[class*="promotion"]', '[class*="promo"]',
  '[data-ad]', '[data-advertisement]', '[data-sponsor]',
  
  // Social media ads
  '[data-testid*="ad"]', '[data-testid*="sponsor"]',
  '.promoted-tweet', '.sponsored-post',
  
  // Popup and overlay ads
  '.popup', '.overlay', '.modal-ad', '.interstitial',
  '[class*="popup"]', '[class*="overlay"]',
  
  // Video ads
  '.video-ad', '.preroll-ad', '.midroll-ad',
  
  // Banner positions
  '.header-ad', '.sidebar-ad', '.footer-ad', '.banner',
  '.leaderboard', '.skyscraper', '.rectangle',
  
  // Cookie and privacy notices (often used for tracking)
  '[class*="cookie-banner"]', '[class*="cookie-notice"]',
  '[class*="privacy-notice"]', '[class*="gdpr"]',
  
  // Iframe ads
  'iframe[src*="doubleclick"]', 'iframe[src*="googlesyndication"]',
  'iframe[src*="googleadservices"]', 'iframe[src*="amazon-adsystem"]',
  'iframe[src*="facebook.com/tr"]', 'iframe[src*="outbrain"]',
  'iframe[src*="taboola"]', 'iframe[src*="criteo"]',
  
  // Script tags
  'script[src*="googletag"]', 'script[src*="adsystem"]',
  'script[src*="doubleclick"]', 'script[src*="outbrain"]'
];

// Enhanced tracking script patterns to remove
const TRACKING_PATTERNS = [
  // Google tracking
  /google-analytics/i,
  /googletagmanager/i,
  /googlesyndication/i,
  /googleadservices/i,
  /doubleclick/i,
  
  // Social media tracking
  /facebook\.net/i,
  /connect\.facebook/i,
  /twitter\.com\/i\/jot/i,
  /linkedin\.com\/li/i,
  /pinterest\.com\/ct/i,
  
  // Amazon tracking
  /amazon-adsystem/i,
  /assoc-amazon/i,
  
  // Content recommendation networks
  /outbrain/i,
  /taboola/i,
  /zemanta/i,
  /revcontent/i,
  
  // Analytics and heat mapping
  /hotjar/i,
  /crazyegg/i,
  /mouseflow/i,
  /fullstory/i,
  /logrocket/i,
  
  // Ad networks
  /adsense/i,
  /criteo/i,
  /rubicon/i,
  /pubmatic/i,
  /openx/i,
  /adsystem/i,
  
  // Marketing automation
  /marketo/i,
  /pardot/i,
  /hubspot/i,
  /mailchimp/i,
  
  // Conversion tracking
  /conversion/i,
  /pixel/i,
  /beacon/i,
  /track/i
];

function removeAds(html: string): { cleanHtml: string; blockedCount: number } {
  const $ = cheerio.load(html);
  let blockedCount = 0;

  // Remove ad elements
  AD_SELECTORS.forEach(selector => {
    const elements = $(selector);
    blockedCount += elements.length;
    elements.remove();
  });

  // Remove tracking scripts
  $('script').each((_, element) => {
    const src = $(element).attr('src') || '';
    const content = $(element).html() || '';
    
    if (TRACKING_PATTERNS.some(pattern => pattern.test(src) || pattern.test(content))) {
      $(element).remove();
      blockedCount++;
    }
  });

  // Remove tracking pixels and beacons
  $('img[src*="analytics"], img[src*="tracking"], img[width="1"][height="1"]').each((_, element) => {
    $(element).remove();
    blockedCount++;
  });

  // Remove social media widgets that track users
  $('[class*="fb-"], [class*="twitter-"], [class*="linkedin-"]').each((_, element) => {
    $(element).remove();
    blockedCount++;
  });

  return {
    cleanHtml: $.html(),
    blockedCount
  };
}

function getProxyServer(region: string): string {
  const servers = {
    'auto': 'us-east-1.proxy',
    'us-east': 'us-east-1.proxy',
    'us-west': 'us-west-1.proxy',
    'eu-west': 'eu-west-1.proxy',
    'asia-pacific': 'ap-southeast-1.proxy'
  };
  return servers[region as keyof typeof servers] || servers.auto;
}

function getUserAgent(type: string): string {
  const userAgents = {
    chrome: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    firefox: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0',
    safari: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15',
    mobile: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1'
  };
  return userAgents[type as keyof typeof userAgents] || userAgents.chrome;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Proxy endpoint for initial requests
  app.post("/api/proxy", async (req, res) => {
    try {
      const validatedRequest = proxyRequestSchema.parse(req.body);
      const { url, adBlockEnabled, javascriptEnabled, userAgent, proxyRegion, baseUrl } = validatedRequest;

      // Validate URL
      const urlObj = new URL(url);
      if (!['http:', 'https:'].includes(urlObj.protocol)) {
        return res.status(400).json({
          success: false,
          error: "Only HTTP and HTTPS URLs are supported"
        });
      }

      // Fetch the website content
      const response = await fetch(url, {
        headers: {
          'User-Agent': getUserAgent(userAgent),
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
          'Accept-Encoding': 'gzip, deflate',
          'DNT': '1',
          'Connection': 'keep-alive',
          'Upgrade-Insecure-Requests': '1'
        },
        redirect: 'follow'
      });

      if (!response.ok) {
        return res.status(400).json({
          success: false,
          error: `Failed to fetch website: ${response.status} ${response.statusText}`
        });
      }

      let html = await response.text();
      let blockedAdsCount = 0;

      // Apply ad blocking if enabled
      if (adBlockEnabled) {
        const result = removeAds(html);
        html = result.cleanHtml;
        blockedAdsCount = result.blockedCount;
      }

      // Remove JavaScript if disabled
      if (!javascriptEnabled) {
        const $ = cheerio.load(html);
        $('script').remove();
        $('[onclick]').removeAttr('onclick');
        $('[onload]').removeAttr('onload');
        html = $.html();
      }

      // Extract title
      const $ = cheerio.load(html);
      const title = $('title').text() || urlObj.hostname;

      // Get the base URL for the current app
      const currentBaseUrl = baseUrl || `${req.protocol}://${req.get('host')}`;
      
      // Convert all URLs to go through our proxy
      $('a[href]').each((_, element) => {
        const href = $(element).attr('href');
        if (href && !href.startsWith('#') && !href.startsWith('javascript:') && !href.startsWith('mailto:') && !href.startsWith('tel:')) {
          let absoluteUrl;
          if (href.startsWith('http') || href.startsWith('//')) {
            absoluteUrl = href.startsWith('//') ? `https:${href}` : href;
          } else {
            absoluteUrl = new URL(href, url).href;
          }
          // Rewrite URL to go through our proxy
          const proxyUrl = `${currentBaseUrl}/proxy-navigate?url=${encodeURIComponent(absoluteUrl)}`;
          $(element).attr('href', proxyUrl);
          $(element).attr('target', '_self');
        }
      });

      // Handle images and other resources
      $('img[src]').each((_, element) => {
        const src = $(element).attr('src');
        if (src && !src.startsWith('data:')) {
          let absoluteUrl;
          if (src.startsWith('http') || src.startsWith('//')) {
            absoluteUrl = src.startsWith('//') ? `https:${src}` : src;
          } else {
            absoluteUrl = new URL(src, url).href;
          }
          $(element).attr('src', `${currentBaseUrl}/proxy-resource?url=${encodeURIComponent(absoluteUrl)}`);
        }
      });

      // Handle CSS and JS resources
      $('link[href]').each((_, element) => {
        const href = $(element).attr('href');
        if (href && !href.startsWith('data:')) {
          let absoluteUrl;
          if (href.startsWith('http') || href.startsWith('//')) {
            absoluteUrl = href.startsWith('//') ? `https:${href}` : href;
          } else {
            absoluteUrl = new URL(href, url).href;
          }
          $(element).attr('href', `${currentBaseUrl}/proxy-resource?url=${encodeURIComponent(absoluteUrl)}`);
        }
      });

      $('script[src]').each((_, element) => {
        const src = $(element).attr('src');
        if (src && !src.startsWith('data:') && javascriptEnabled) {
          let absoluteUrl;
          if (src.startsWith('http') || src.startsWith('//')) {
            absoluteUrl = src.startsWith('//') ? `https:${src}` : src;
          } else {
            absoluteUrl = new URL(src, url).href;
          }
          $(element).attr('src', `${currentBaseUrl}/proxy-resource?url=${encodeURIComponent(absoluteUrl)}`);
        }
      });

      // Handle forms
      $('form').each((_, element) => {
        const action = $(element).attr('action');
        if (action) {
          let absoluteUrl;
          if (action.startsWith('http') || action.startsWith('//')) {
            absoluteUrl = action.startsWith('//') ? `https:${action}` : action;
          } else {
            absoluteUrl = new URL(action, url).href;
          }
          $(element).attr('action', `${currentBaseUrl}/proxy-form?url=${encodeURIComponent(absoluteUrl)}`);
        }
      });

      // Add JavaScript to ensure consistent link interception in preview mode
      const previewProxyScript = `
        <script>
          (function() {
            const currentBaseUrl = '${currentBaseUrl}';
            const currentUrl = '${url}';
            
            // Function to convert URL to proxy URL
            function makeProxyUrl(url) {
              if (url.startsWith('#') || url.startsWith('javascript:') || url.startsWith('mailto:') || url.startsWith('tel:')) {
                return url;
              }
              
              let absoluteUrl;
              if (url.startsWith('http') || url.startsWith('//')) {
                absoluteUrl = url.startsWith('//') ? 'https:' + url : url;
              } else {
                try {
                  absoluteUrl = new URL(url, currentUrl).href;
                } catch (e) {
                  return url;
                }
              }
              return currentBaseUrl + '/proxy-navigate?url=' + encodeURIComponent(absoluteUrl);
            }
            
            // Intercept all click events
            document.addEventListener('click', function(e) {
              const target = e.target.closest('a');
              if (target && target.href) {
                const originalHref = target.getAttribute('href');
                if (originalHref && !originalHref.includes('/proxy-navigate?url=')) {
                  e.preventDefault();
                  const proxyUrl = makeProxyUrl(originalHref);
                  window.open(proxyUrl, '_blank');
                }
              }
            }, true);
          })();
        </script>
      `;

      html = html.replace('</head>', previewProxyScript + '</head>');
      html = $.html();

      res.json({
        success: true,
        content: html,
        url: url,
        title: title,
        blockedAdsCount: blockedAdsCount,
        proxyServer: getProxyServer(proxyRegion)
      });

    } catch (error) {
      console.error('Proxy error:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: error.errors[0]?.message || "Invalid request data"
        });
      }

      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Internal server error"
      });
    }
  });

  // Proxy navigation endpoint - handles when users click links
  app.get("/proxy-navigate", async (req, res) => {
    try {
      const targetUrl = req.query.url as string;
      
      if (!targetUrl) {
        return res.status(400).send("URL parameter is required");
      }

      // Validate URL
      const urlObj = new URL(targetUrl);
      if (!['http:', 'https:'].includes(urlObj.protocol)) {
        return res.status(400).send("Only HTTP and HTTPS URLs are supported");
      }

      // Fetch the website content with ad blocking enabled by default
      const response = await fetch(targetUrl, {
        headers: {
          'User-Agent': getUserAgent('chrome'),
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
          'Accept-Encoding': 'gzip, deflate',
          'DNT': '1',
          'Connection': 'keep-alive',
          'Upgrade-Insecure-Requests': '1'
        },
        redirect: 'follow'
      });

      if (!response.ok) {
        return res.status(400).send(`Failed to fetch website: ${response.status} ${response.statusText}`);
      }

      let html = await response.text();

      // Apply ad blocking
      const result = removeAds(html);
      html = result.cleanHtml;

      // Extract title and process URLs
      const $ = cheerio.load(html);
      const title = $('title').text() || urlObj.hostname;
      const currentBaseUrl = `${req.protocol}://${req.get('host')}`;

      // Convert all URLs to go through our proxy
      $('a[href]').each((_, element) => {
        const href = $(element).attr('href');
        if (href && !href.startsWith('#') && !href.startsWith('javascript:') && !href.startsWith('mailto:') && !href.startsWith('tel:')) {
          let absoluteUrl;
          if (href.startsWith('http') || href.startsWith('//')) {
            absoluteUrl = href.startsWith('//') ? `https:${href}` : href;
          } else {
            absoluteUrl = new URL(href, targetUrl).href;
          }
          const proxyUrl = `${currentBaseUrl}/proxy-navigate?url=${encodeURIComponent(absoluteUrl)}`;
          $(element).attr('href', proxyUrl);
          $(element).attr('target', '_self');
        }
      });

      // Handle images and other resources
      $('img[src]').each((_, element) => {
        const src = $(element).attr('src');
        if (src && !src.startsWith('data:')) {
          let absoluteUrl;
          if (src.startsWith('http') || src.startsWith('//')) {
            absoluteUrl = src.startsWith('//') ? `https:${src}` : src;
          } else {
            absoluteUrl = new URL(src, targetUrl).href;
          }
          $(element).attr('src', `${currentBaseUrl}/proxy-resource?url=${encodeURIComponent(absoluteUrl)}`);
        }
      });

      // Handle CSS and JS resources
      $('link[href]').each((_, element) => {
        const href = $(element).attr('href');
        if (href && !href.startsWith('data:')) {
          let absoluteUrl;
          if (href.startsWith('http') || href.startsWith('//')) {
            absoluteUrl = href.startsWith('//') ? `https:${href}` : href;
          } else {
            absoluteUrl = new URL(href, targetUrl).href;
          }
          $(element).attr('href', `${currentBaseUrl}/proxy-resource?url=${encodeURIComponent(absoluteUrl)}`);
        }
      });

      $('script[src]').each((_, element) => {
        const src = $(element).attr('src');
        if (src && !src.startsWith('data:')) {
          let absoluteUrl;
          if (src.startsWith('http') || src.startsWith('//')) {
            absoluteUrl = src.startsWith('//') ? `https:${src}` : src;
          } else {
            absoluteUrl = new URL(src, targetUrl).href;
          }
          $(element).attr('src', `${currentBaseUrl}/proxy-resource?url=${encodeURIComponent(absoluteUrl)}`);
        }
      });

      // Handle forms
      $('form').each((_, element) => {
        const action = $(element).attr('action');
        if (action) {
          let absoluteUrl;
          if (action.startsWith('http') || action.startsWith('//')) {
            absoluteUrl = action.startsWith('//') ? `https:${action}` : action;
          } else {
            absoluteUrl = new URL(action, targetUrl).href;
          }
          $(element).attr('action', `${currentBaseUrl}/proxy-form?url=${encodeURIComponent(absoluteUrl)}`);
        }
      });

      // Add JavaScript to intercept dynamic links and ensure all navigation goes through proxy
      const proxyScript = `
        <script>
          (function() {
            const currentBaseUrl = '${currentBaseUrl}';
            const currentUrl = '${targetUrl}';
            
            // Function to convert URL to proxy URL
            function makeProxyUrl(url) {
              if (url.startsWith('#') || url.startsWith('javascript:') || url.startsWith('mailto:') || url.startsWith('tel:')) {
                return url;
              }
              
              let absoluteUrl;
              if (url.startsWith('http') || url.startsWith('//')) {
                absoluteUrl = url.startsWith('//') ? 'https:' + url : url;
              } else {
                try {
                  absoluteUrl = new URL(url, currentUrl).href;
                } catch (e) {
                  return url;
                }
              }
              return currentBaseUrl + '/proxy-navigate?url=' + encodeURIComponent(absoluteUrl);
            }
            
            // Intercept all click events
            document.addEventListener('click', function(e) {
              const target = e.target.closest('a');
              if (target && target.href) {
                const originalHref = target.getAttribute('href');
                if (originalHref && !originalHref.includes('/proxy-navigate?url=')) {
                  e.preventDefault();
                  const proxyUrl = makeProxyUrl(originalHref);
                  if (target.target === '_blank' || e.ctrlKey || e.metaKey) {
                    window.open(proxyUrl, '_blank');
                  } else {
                    window.location.href = proxyUrl;
                  }
                }
              }
            }, true);
            
            // Intercept dynamically added links
            const observer = new MutationObserver(function(mutations) {
              mutations.forEach(function(mutation) {
                if (mutation.addedNodes) {
                  mutation.addedNodes.forEach(function(node) {
                    if (node.nodeType === 1) { // Element node
                      // Check if the node itself is a link
                      if (node.tagName === 'A' && node.href) {
                        const originalHref = node.getAttribute('href');
                        if (originalHref && !originalHref.includes('/proxy-navigate?url=')) {
                          node.href = makeProxyUrl(originalHref);
                        }
                      }
                      // Check for links within the node
                      const links = node.querySelectorAll ? node.querySelectorAll('a[href]') : [];
                      links.forEach(function(link) {
                        const originalHref = link.getAttribute('href');
                        if (originalHref && !originalHref.includes('/proxy-navigate?url=')) {
                          link.href = makeProxyUrl(originalHref);
                        }
                      });
                    }
                  });
                }
              });
            });
            
            observer.observe(document.body, {
              childList: true,
              subtree: true
            });
          })();
        </script>
      `;

      // Add navigation indicator
      const indicator = `
        <div style="position: fixed; top: 0; left: 0; right: 0; background: #1e40af; color: white; padding: 8px 16px; font-size: 14px; z-index: 9999; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          <div style="display: flex; align-items: center; justify-content: space-between; max-width: 1200px; margin: 0 auto;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/>
              </svg>
              <span>ProxyBrowse - Secured & Ad-Free</span>
            </div>
            <div style="font-family: monospace; font-size: 12px; opacity: 0.8;">
              ${urlObj.hostname} • ${result.blockedCount} ads blocked
            </div>
          </div>
        </div>
        <div style="height: 40px;"></div>
      `;

      html = html.replace('<body>', '<body>' + indicator);
      html = html.replace('</head>', proxyScript + '</head>');

      res.setHeader('Content-Type', 'text/html');
      res.send($.html());

    } catch (error) {
      console.error('Proxy navigation error:', error);
      res.status(500).send(`Error loading page: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  });

  // Proxy resource endpoint - handles CSS, JS, images etc
  app.get("/proxy-resource", async (req, res) => {
    try {
      const targetUrl = req.query.url as string;
      
      if (!targetUrl) {
        return res.status(400).send("URL parameter is required");
      }

      // Validate URL
      const urlObj = new URL(targetUrl);
      if (!['http:', 'https:'].includes(urlObj.protocol)) {
        return res.status(400).send("Only HTTP and HTTPS URLs are supported");
      }

      const response = await fetch(targetUrl, {
        headers: {
          'User-Agent': getUserAgent('chrome'),
          'Accept': '*/*',
          'Referer': urlObj.origin,
        },
        redirect: 'follow'
      });

      if (!response.ok) {
        return res.status(response.status).send(`Failed to fetch resource: ${response.statusText}`);
      }

      // Set appropriate content type
      const contentType = response.headers.get('content-type');
      if (contentType) {
        res.setHeader('Content-Type', contentType);
      }

      // Set cache headers
      res.setHeader('Cache-Control', 'public, max-age=3600');
      
      const buffer = await response.arrayBuffer();
      res.send(Buffer.from(buffer));

    } catch (error) {
      console.error('Proxy resource error:', error);
      res.status(500).send(`Error loading resource: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  });

  // Proxy form endpoint - handles form submissions
  app.post("/proxy-form", async (req, res) => {
    try {
      const targetUrl = req.query.url as string;
      
      if (!targetUrl) {
        return res.status(400).send("URL parameter is required");
      }

      // Validate URL
      const urlObj = new URL(targetUrl);
      if (!['http:', 'https:'].includes(urlObj.protocol)) {
        return res.status(400).send("Only HTTP and HTTPS URLs are supported");
      }

      // Forward the form data
      const response = await fetch(targetUrl, {
        method: 'POST',
        headers: {
          'User-Agent': getUserAgent('chrome'),
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Referer': urlObj.origin,
        },
        body: new URLSearchParams(req.body).toString(),
        redirect: 'follow'
      });

      if (!response.ok) {
        return res.status(400).send(`Failed to submit form: ${response.status} ${response.statusText}`);
      }

      // Redirect to the result page through our proxy
      const finalUrl = response.url;
      res.redirect(`/proxy-navigate?url=${encodeURIComponent(finalUrl)}`);

    } catch (error) {
      console.error('Proxy form error:', error);
      res.status(500).send(`Error submitting form: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
