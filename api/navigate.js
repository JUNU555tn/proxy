const cheerio = require('cheerio');

// Same ad blocking arrays as proxy.js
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
  /google-analytics/i, /googletagmanager/i, /googlesyndication/i, /googleadservices/i, /doubleclick/i,
  /facebook\.net/i, /connect\.facebook/i, /twitter\.com\/i\/jot/i, /linkedin\.com\/li/i, /pinterest\.com\/ct/i,
  /amazon-adsystem/i, /assoc-amazon/i, /outbrain/i, /taboola/i, /zemanta/i, /revcontent/i,
  /hotjar/i, /crazyegg/i, /mouseflow/i, /fullstory/i, /logrocket/i,
  /adsense/i, /criteo/i, /rubicon/i, /pubmatic/i, /openx/i, /adsystem/i,
  /marketo/i, /pardot/i, /hubspot/i, /mailchimp/i, /conversion/i, /pixel/i, /beacon/i, /track/i
];

function removeAds(html) {
  const $ = cheerio.load(html);
  let blockedCount = 0;

  AD_SELECTORS.forEach(selector => {
    try {
      const elements = $(selector);
      blockedCount += elements.length;
      elements.remove();
    } catch (e) {}
  });

  $('script').each((_, element) => {
    const src = $(element).attr('src') || '';
    const content = $(element).html() || '';
    
    if (TRACKING_PATTERNS.some(pattern => pattern.test(src) || pattern.test(content))) {
      $(element).remove();
      blockedCount++;
    }
  });

  $('img[src*="analytics"], img[src*="tracking"], img[width="1"][height="1"]').each((_, element) => {
    $(element).remove();
    blockedCount++;
  });

  $('[class*="fb-"], [class*="twitter-"], [class*="linkedin-"]').each((_, element) => {
    $(element).remove();
    blockedCount++;
  });

  return { cleanHtml: $.html(), blockedCount };
}

function getUserAgent(type = 'chrome') {
  const userAgents = {
    chrome: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    firefox: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0',
    safari: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15'
  };
  return userAgents[type] || userAgents.chrome;
}

module.exports = async (req, res) => {
  try {
    const targetUrl = req.query.url;
    
    if (!targetUrl) {
      return res.status(400).send('URL parameter is required');
    }

    const urlObj = new URL(targetUrl);
    if (!['http:', 'https:'].includes(urlObj.protocol)) {
      return res.status(400).send('Only HTTP and HTTPS URLs are supported');
    }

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

    // Process URLs
    const $ = cheerio.load(html);
    const title = $('title').text() || urlObj.hostname;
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
            absoluteUrl = new URL(href, targetUrl).href;
          } catch (e) {
            return;
          }
        }
        const proxyUrl = `${currentBaseUrl}/api/navigate?url=${encodeURIComponent(absoluteUrl)}`;
        $(element).attr('href', proxyUrl);
        $(element).attr('target', '_self');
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
            absoluteUrl = new URL(src, targetUrl).href;
          } catch (e) {
            return;
          }
        }
        $(element).attr(attrName, absoluteUrl);
      }
    });

    // Add proxy JavaScript and navigation indicator
    const proxyScript = `
      <script>
        (function() {
          const currentBaseUrl = '${currentBaseUrl}';
          const currentUrl = '${targetUrl}';
          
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
              if (target.target === '_blank' || e.ctrlKey || e.metaKey) {
                window.open(proxyUrl, '_blank');
              } else {
                window.location.href = proxyUrl;
              }
            }
          }, true);

          const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
              if (mutation.addedNodes) {
                mutation.addedNodes.forEach(function(node) {
                  if (node.nodeType === 1) {
                    if (node.tagName === 'A' && node.href) {
                      const originalHref = node.getAttribute('href');
                      if (originalHref && !originalHref.includes('/api/navigate?url=')) {
                        node.href = makeProxyUrl(originalHref);
                      }
                    }
                    const links = node.querySelectorAll ? node.querySelectorAll('a[href]') : [];
                    links.forEach(function(link) {
                      const originalHref = link.getAttribute('href');
                      if (originalHref && !originalHref.includes('/api/navigate?url=')) {
                        link.href = makeProxyUrl(originalHref);
                      }
                    });
                  }
                });
              }
            });
          });
          
          observer.observe(document.body, { childList: true, subtree: true });
        })();
      </script>
    `;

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
    console.error('Navigation error:', error);
    res.status(500).send(`Error loading page: ${error.message}`);
  }
};