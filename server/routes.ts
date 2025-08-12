import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { proxyRequestSchema } from "@shared/schema";
import * as cheerio from "cheerio";

// Ad blocking selectors - common ad and tracking elements
const AD_SELECTORS = [
  '.ad', '.ads', '.advertisement', '.banner-ad',
  '[class*="ad-"]', '[id*="ad-"]', '[class*="ads-"]', '[id*="ads-"]',
  '.google-ads', '.adsense', '.adnxs', '.doubleclick',
  '[class*="sponsored"]', '[class*="promotion"]',
  '.popup', '.overlay', '.modal-ad',
  'iframe[src*="doubleclick"]', 'iframe[src*="googlesyndication"]',
  'iframe[src*="googleadservices"]', 'iframe[src*="amazon-adsystem"]',
  '[class*="cookie-banner"]', '[class*="cookie-notice"]',
  'script[src*="googletag"]', 'script[src*="adsystem"]'
];

// Tracking script patterns to remove
const TRACKING_PATTERNS = [
  /google-analytics/i,
  /googletagmanager/i,
  /facebook\.net/i,
  /doubleclick/i,
  /googlesyndication/i,
  /amazon-adsystem/i,
  /outbrain/i,
  /taboola/i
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
  // Proxy endpoint
  app.post("/api/proxy", async (req, res) => {
    try {
      const validatedRequest = proxyRequestSchema.parse(req.body);
      const { url, adBlockEnabled, javascriptEnabled, userAgent, proxyRegion } = validatedRequest;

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

      // Convert relative URLs to absolute
      $('a[href]').each((_, element) => {
        const href = $(element).attr('href');
        if (href && !href.startsWith('http') && !href.startsWith('//')) {
          $(element).attr('href', new URL(href, url).href);
        }
      });

      $('img[src]').each((_, element) => {
        const src = $(element).attr('src');
        if (src && !src.startsWith('http') && !src.startsWith('//') && !src.startsWith('data:')) {
          $(element).attr('src', new URL(src, url).href);
        }
      });

      $('link[href]').each((_, element) => {
        const href = $(element).attr('href');
        if (href && !href.startsWith('http') && !href.startsWith('//')) {
          $(element).attr('href', new URL(href, url).href);
        }
      });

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

  const httpServer = createServer(app);
  return httpServer;
}
