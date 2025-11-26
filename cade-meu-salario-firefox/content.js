// Cadê Meu Salário? - Content Script
(function() {
  'use strict';

  const api = typeof browser !== 'undefined' ? browser : chrome;

  let settings = {
    hourlyRate: 0,
    currency: 'BRL',
    enabled: true
  };

  const MIN_PRICE = 5;
  const processed = new WeakSet();

  // Format hours into readable string
  function formatHours(hours) {
    if (hours < 1) {
      return `${Math.round(hours * 60)}min`;
    } else if (hours < 8) {
      const h = Math.floor(hours);
      const m = Math.round((hours - h) * 60);
      return m === 0 ? `${h}h` : `${h}h${m}m`;
    } else if (hours < 40) {
      const days = hours / 8;
      return days < 1.1 ? '1 dia' : `${days.toFixed(1).replace('.', ',')} dias`;
    } else if (hours < 160) {
      const weeks = hours / 40;
      return weeks < 1.1 ? '1 sem' : `${weeks.toFixed(1).replace('.', ',')} sem`;
    } else if (hours < 1920) {
      const months = hours / 160;
      return months < 1.1 ? '1 mês' : `${months.toFixed(1).replace('.', ',')} meses`;
    } else {
      const years = hours / 1920;
      if (years >= 10) return `${Math.round(years)} anos`;
      return years < 1.1 ? '1 ano' : `${years.toFixed(1).replace('.', ',')} anos`;
    }
  }

  // Parse Brazilian price
  function parsePrice(str) {
    let cleaned = str.replace(/[R$\s]/g, '');
    cleaned = cleaned.replace(/\./g, '').replace(',', '.');
    const val = parseFloat(cleaned);
    return isNaN(val) ? null : val;
  }

  // Check if should skip this element
  function shouldSkip(el, text) {
    if (!el || processed.has(el)) return true;
    
    const t = (text || el.textContent || '').toLowerCase();
    const cls = (el.className || '').toString().toLowerCase();
    
    // Skip patterns - only skip non-price elements
    const skipWords = [
      'desconto', 'off', 'frete', 'cashback', 'cupom',
      'avalia', 'rating', 'estrela', 'star', 'review', 'entrega',
      'shipping', 'coupon', 'economize', 'econom'
    ];
    
    for (const word of skipWords) {
      if (cls.includes(word)) return true;
    }
    
    // Skip percentages
    if (/%/.test(t) && t.length < 30) return true;
    
    // Skip subscription prices
    if (/\/m[eê]s/i.test(t)) return true;
    if (/por\s+m[eê]s/i.test(t)) return true;
    if (/mensal/i.test(t)) return true;
    if (/\/ano/i.test(t)) return true;
    if (/anual/i.test(t)) return true;
    if (/assinatura/i.test(t)) return true;
    
    // Skip old/strikethrough prices
    if (cls.includes('old') || cls.includes('was') || cls.includes('strike') || 
        cls.includes('antigo') || cls.includes('original')) return true;
    
    // Check CSS strikethrough
    try {
      const style = window.getComputedStyle(el);
      if (style.textDecoration.includes('line-through')) return true;
    } catch (e) {}
    
    return false;
  }

  // Create tooltip
  function createTooltip(hours) {
    const span = document.createElement('span');
    span.className = 'price-hours-tooltip';
    span.textContent = formatHours(hours);
    return span;
  }

  // Main price finder
  function findAndTagPrices() {
    if (!settings.enabled || settings.hourlyRate <= 0) return;

    // BRL price regex - requires R$ symbol
    const priceRegex = /R\$\s*\d{1,3}(?:\.\d{3})*(?:,\d{2})?/g;

    // Strategy 1: Look for data-price attributes (Google, e-commerce)
    document.querySelectorAll('[data-price], [data-value], [data-offer-price]').forEach(el => {
      if (processed.has(el) || el.querySelector('.price-hours-tooltip')) return;
      
      const dataPrice = el.getAttribute('data-price') || el.getAttribute('data-value') || el.getAttribute('data-offer-price');
      if (dataPrice) {
        const price = parseFloat(dataPrice.replace(',', '.'));
        if (price >= MIN_PRICE) {
          processed.add(el);
          const hours = price / settings.hourlyRate;
          el.appendChild(document.createTextNode(' '));
          el.appendChild(createTooltip(hours));
        }
      }
    });

    // Strategy 2: Specific selectors for Google Shopping and e-commerce
    const selectors = [
      // Google Shopping 2024
      '[data-docid] [jscontroller]',
      '.sh-dgr__grid-result',
      '.sh-dlr__list-result', 
      '.sh-pr__product-results-grid .sh-dgr__content',
      '.pla-unit-container',
      '.commercial-unit-desktop-top',
      '.mnr-c',
      '.sh-np__click-target',
      // Google search shopping cards
      '.cu-container',
      '.pla-unit',
      '.pla-extensions-container',
      // Mercado Livre - updated 2024
      '.andes-money-amount',
      '.andes-money-amount__fraction',
      '.andes-money-amount__cents',
      '.ui-search-price__second-line',
      '.ui-search-price__part',
      '.price-tag-fraction',
      '.price-tag',
      '[class*="ui-search-price"]',
      '.ui-pdp-price__second-line',
      '.ui-pdp-price',
      '.items-list .price',
      '.item__price',
      '.promotion-item__price',
      // Amazon
      '.a-price-whole',
      '.a-price',
      '.a-offscreen',
      // Magazine Luiza
      '[data-testid="price-value"]',
      '[data-testid="price"]',
      // Americanas / Shoptime / Submarino
      '.priceSales',
      '.price__SalesPrice',
      // Casas Bahia
      '.price-current-value',
      // Generic
      '[class*="price" i]:not([class*="old" i]):not([class*="was" i])',
      '[class*="preco" i]:not([class*="antigo" i])',
      '[class*="valor" i]:not([class*="antigo" i])'
    ];

    for (const selector of selectors) {
      try {
        document.querySelectorAll(selector).forEach(el => {
          if (processed.has(el) || el.querySelector('.price-hours-tooltip')) return;
          
          const text = el.textContent || '';
          if (shouldSkip(el, text)) return;
          
          const matches = text.match(priceRegex);
          if (matches && matches.length > 0) {
            // Get the highest price (usually the actual price, not cents)
            let bestPrice = 0;
            let bestMatch = '';
            for (const m of matches) {
              const p = parsePrice(m);
              if (p && p > bestPrice && p >= MIN_PRICE) {
                bestPrice = p;
                bestMatch = m;
              }
            }
            
            if (bestPrice > 0) {
              processed.add(el);
              const hours = bestPrice / settings.hourlyRate;
              
              // Find best insertion point
              const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
              let inserted = false;
              let node;
              
              while ((node = walker.nextNode())) {
                if (node.textContent.includes(bestMatch.replace('R$', '').trim().split(',')[0])) {
                  const parent = node.parentElement;
                  if (parent && !parent.querySelector('.price-hours-tooltip')) {
                    parent.appendChild(document.createTextNode(' '));
                    parent.appendChild(createTooltip(hours));
                    inserted = true;
                    break;
                  }
                }
              }
              
              if (!inserted && !el.querySelector('.price-hours-tooltip')) {
                el.appendChild(document.createTextNode(' '));
                el.appendChild(createTooltip(hours));
              }
            }
          }
        });
      } catch (e) {}
    }

    // Strategy 3: Direct text scan for R$ patterns
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) => {
        if (!node.textContent.includes('R$')) return NodeFilter.FILTER_REJECT;
        if (!priceRegex.test(node.textContent)) return NodeFilter.FILTER_REJECT;
        priceRegex.lastIndex = 0;
        
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        if (parent.closest('.price-hours-tooltip')) return NodeFilter.FILTER_REJECT;
        if (processed.has(parent)) return NodeFilter.FILTER_REJECT;
        
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    const textNodes = [];
    let n;
    while ((n = walker.nextNode())) textNodes.push(n);

    textNodes.forEach(node => {
      const parent = node.parentElement;
      if (!parent || shouldSkip(parent, node.textContent)) return;
      if (parent.querySelector('.price-hours-tooltip')) return;
      
      const text = node.textContent;
      priceRegex.lastIndex = 0;
      const matches = text.match(priceRegex);
      
      if (matches) {
        for (const match of matches) {
          const price = parsePrice(match);
          if (price && price >= MIN_PRICE) {
            processed.add(parent);
            const hours = price / settings.hourlyRate;
            parent.appendChild(document.createTextNode(' '));
            parent.appendChild(createTooltip(hours));
            break; // Only one tooltip per element
          }
        }
      }
    });
  }

  // Initialize
  function init() {
    api.storage.local.get(['hourlyRate', 'currency', 'enabled'], (result) => {
      if (result.hourlyRate) settings.hourlyRate = result.hourlyRate;
      if (result.currency) settings.currency = result.currency;
      if (result.enabled !== undefined) settings.enabled = result.enabled;

      if (settings.enabled && settings.hourlyRate > 0) {
        // Run multiple times for dynamic content
        findAndTagPrices();
        setTimeout(findAndTagPrices, 1000);
        setTimeout(findAndTagPrices, 2500);
        setTimeout(findAndTagPrices, 5000);
        setTimeout(findAndTagPrices, 8000);

        // Observe DOM changes
        const observer = new MutationObserver(() => {
          clearTimeout(window._cmsDebounce);
          window._cmsDebounce = setTimeout(findAndTagPrices, 300);
        });
        
        observer.observe(document.body, { childList: true, subtree: true });
      }
    });
  }

  // Listen for storage changes
  api.storage.onChanged.addListener((changes) => {
    if (changes.hourlyRate) settings.hourlyRate = changes.hourlyRate.newValue;
    if (changes.currency) settings.currency = changes.currency.newValue;
    if (changes.enabled) settings.enabled = changes.enabled.newValue;
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
