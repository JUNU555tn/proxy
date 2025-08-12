const cheerio = require('cheerio');

// Enhanced ad blocking selectors
const AD_SELECTORS = [
  '.ad', '.ads', '.advertisement', '.banner-ad', '.advert',
  '[class*="ad-"]', '[id*="ad-"]', '[class*="ads-"]', '[id*="ads-"]',
  '[class*="advert"]', '[id*="advert"]',
  '.google-ads', '.adsense', '.adnxs', '.doubleclick', '.gpt-ad',
  'ins.adsbygoogle', '.adsbygoogle',
  '[class*="sponsored"]', '[class*="promotion"]', '[class*="promo"]',
  '[data-ad]', '[data-advertisement]', '[data-sponsor]',
  '[data-testid*="ad"]', '[data-testid*="sponsor"]',
  '.promoted-tweet', '.sponsored-post',
  '.popup', '.overlay', '.modal-ad', '.interstitial',
  '[class*="popup"]', '[class*="overlay"]',
  '.video-ad', '.preroll-ad', '.midroll-ad',
  '.header-ad', '.sidebar-ad', '.footer-ad', '.banner',
  '.leaderboard', '.skyscraper', '.rectangle',
  '[class*="cookie-banner"]', '[class*="cookie-notice"]',
  '[class*="privacy-notice"]', '[class*="gdpr"]',
  'iframe[src*="doubleclick"]', 'iframe[src*="googlesyndication"]',
  'iframe[src*="googleadservices"]', 'iframe[src*="amazon-adsystem"]',
  'iframe[src*="facebook.com/tr"]', 'iframe[src*="outbrain"]',
  'iframe[src*="taboola"]', 'iframe[src*="criteo"]',
  'script[src*="googletag"]', 'script[src*="adsystem"]',
  'script[src*="doubleclick"]', 'script[src*="outbrain"]'
];

const TRACKING_PATTERNS = [
  /google-analytics/i,
  /googletagmanager/i,
  /googlesyndication/i,
  /googleadservices/i,
  /doubleclick/i,
  /facebook\.net/i,
  /connect\.facebook/i,
  /twitter\.com\/i\/jot/i,
  /linkedin\.com\/li/i,
  /pinterest\.com\/ct/i,
  /amazon-adsystem/i,
  /assoc-amazon/i,
  /outbrain/i,
  /taboola/i,
  /zemanta/i,
  /revcontent/i,
  /hotjar/i,
  /crazyegg/i,
  /mouseflow/i,
  /fullstory/i,
  /logrocket/i,
  /adsense/i,
  /criteo/i,
  /rubicon/i,
  /pubmatic/i,
  /openx/i,
  /adsystem/i,
  /marketo/i,
  /pardot/i,
  /hubspot/i,
  /mailchimp/i,
  /conversion/i,
  /pixel/i,
  /beacon/i,
  /track/i
];

function removeAds(html) {
  const $ = cheerio.load(html);
  let blockedCount = 0;

  // Remove ad elements
  AD_SELECTORS.forEach(selector => {
    try {
      const elements = $(selector);
      blockedCount += elements.length;
      elements.remove();
    } catch (e) {
      // Continue if selector fails
    }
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

  // Remove tracking pixels
  $('img[src*="analytics"], img[src*="tracking"], img[width="1"][height="1"]').each((_, element) => {
    $(element).remove();
    blockedCount++;
  });

  // Remove social media tracking widgets
  $('[class*="fb-"], [class*="twitter-"], [class*="linkedin-"]').each((_, element) => {
    $(element).remove();
    blockedCount++;
  });

  return {
    cleanHtml: $.html(),
    blockedCount
  };
}

function getUserAgent(type) {
  const userAgents = {
    chrome: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    firefox: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0',
    safari: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15',
    mobile: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1'
  };
  return userAgents[type] || userAgents.chrome;
}

module.exports = async (req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { url, adBlockEnabled = true, javascriptEnabled = true, userAgent = 'chrome' } = req.body;

    if (!url) {
      return res.status(400).json({
        success: false,
        error: 'URL is required'
      });
    }

    // Validate URL
    const urlObj = new URL(url);
    if (!['http:', 'https:'].includes(urlObj.protocol)) {
      return res.status(400).json({
        success: false,
        error: 'Only HTTP and HTTPS URLs are supported'
      });
    }

    // Fetch the website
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

    // Process URLs for proxy navigation
    const currentBaseUrl = `https://${req.headers.host}`;

    // Convert all URLs to go through our proxy
    $('a[href]').each((_, element) => {
      const href = $(element).attr('href');
      if (href && !href.startsWith('#') && !href.startsWith('javascript:') && !href.startsWith('mailto:') && !href.startsWith('tel:')) {
        let absoluteUrl;
        if (href.startsWith('http') || href.startsWith('//')) {
          absoluteUrl = href.startsWith('//') ? `https:${href}` : href;
        } else {
          try {
            absoluteUrl = new URL(href, url).href;
          } catch (e) {
            return;
          }
        }
        const proxyUrl = `${currentBaseUrl}/api/navigate?url=${encodeURIComponent(absoluteUrl)}`;
        $(element).attr('href', proxyUrl);
        $(element).attr('target', '_blank');
      }
    });

    // Handle resources
    $('img[src], link[href], script[src]').each((_, element) => {
      const attrName = $(element).attr('src') ? 'src' : 'href';
      const src = $(element).attr(attrName);
      if (src && !src.startsWith('data:')) {
        let absoluteUrl;
        if (src.startsWith('http') || src.startsWith('//')) {
          absoluteUrl = src.startsWith('//') ? `https:${src}` : src;
        } else {
          try {
            absoluteUrl = new URL(src, url).href;
          } catch (e) {
            return;
          }
        }
        $(element).attr(attrName, absoluteUrl);
      }
    });

    // Add proxy script for dynamic content
    const proxyScript = `
      <script>
        (function() {
          const currentBaseUrl = '${currentBaseUrl}';
          const currentUrl = '${url}';
          
          function makeProxyUrl(url) {
            if (url.startsWith('#') || url.startsWith('javascript:') || url.startsWith('mailto:') || url.startsWith('tel:')) {
              return url;
            }
            
            let absoluteUrl;
            try {
              if (url.startsWith('http') || url.startsWith('//')) {
                absoluteUrl = url.startsWith('//') ? 'https:' + url : url;
              } else {
                absoluteUrl = new URL(url, currentUrl).href;
              }
              return currentBaseUrl + '/api/navigate?url=' + encodeURIComponent(absoluteUrl);
            } catch (e) {
              return url;
            }
          }
          
          document.addEventListener('click', function(e) {
            const target = e.target.closest('a');
            if (target && target.href && !target.href.includes('/api/navigate?url=')) {
              e.preventDefault();
              const proxyUrl = makeProxyUrl(target.getAttribute('href') || target.href);
              window.open(proxyUrl, '_blank');
            }
          }, true);
        })();
      </script>
    `;

    html = html.replace('</head>', proxyScript + '</head>');
    html = $.html();

    res.json({
      success: true,
      content: html,
      url: url,
      title: title,
      blockedAdsCount: blockedAdsCount,
      proxyServer: 'vercel-proxy'
    });

  } catch (error) {
    console.error('Proxy error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error'
    });
  }
};