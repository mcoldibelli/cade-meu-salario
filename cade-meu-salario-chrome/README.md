# 💰⏱️ Price to Hours Worked

A browser extension that shows you how many hours you need to work to afford items you see online. Transform how you think about purchases by seeing prices in terms of your time!

## Features

- **Real-time conversion**: Automatically detects prices on web pages and shows equivalent work hours
- **Multiple currencies**: Supports BRL (R$), USD ($), EUR (€), and GBP (£)
- **Flexible salary input**: Enter hourly, monthly, or yearly salary
- **Customizable work hours**: Set your weekly work hours for accurate calculations
- **Clean UI**: Non-intrusive tooltips that don't break page layouts
- **Dynamic content support**: Works with pages that load content dynamically (AJAX, infinite scroll)
- **Toggle on/off**: Easily enable or disable conversion without uninstalling

## Installation

### Chrome / Edge / Brave (Chromium-based browsers)

1. Download or clone this repository
2. Open your browser and go to:
   - Chrome: `chrome://extensions/`
   - Edge: `edge://extensions/`
   - Brave: `brave://extensions/`
3. Enable **Developer mode** (toggle in the top-right corner)
4. Click **Load unpacked**
5. Select the `salary-price-extension` folder
6. The extension icon should appear in your toolbar!

### Firefox

Firefox requires some modifications to the manifest. A Firefox-compatible version may be added in future updates.

## Usage

1. Click the extension icon in your toolbar
2. Enter your salary amount
3. Select the period (hourly, monthly, or yearly)
4. Choose your currency
5. Set your weekly work hours (default: 40)
6. Click **Save Settings**
7. Refresh any open pages to see prices converted!

## Example

If you earn R$ 5,000/month working 40 hours/week:
- Your hourly rate ≈ R$ 28.85/hr
- A R$ 150 item = ~5.2 hours of work
- A R$ 3,000 phone = ~104 hours (~2.6 weeks of work)

## Screenshots

The extension adds small purple badges next to prices showing work hours:

```
iPhone 15 Pro - R$ 7.999,00 ⏱️ 2.1 months
```

## Technical Details

### Files Structure

```
salary-price-extension/
├── manifest.json      # Extension configuration (Manifest V3)
├── popup.html         # Settings popup UI
├── popup.js           # Settings logic
├── content.js         # Price detection and conversion
├── content.css        # Tooltip styles
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

### How It Works

1. **Content Script** (`content.js`) runs on every page
2. It scans the DOM for price patterns matching your currency
3. For each price found, it calculates hours = price / hourly_rate
4. A tooltip is inserted after the price showing work hours
5. A MutationObserver watches for dynamically added content

### Supported Price Formats

| Currency | Formats Detected |
|----------|------------------|
| BRL | R$ 1.234,56 • R$1234,56 • 1.234,56 reais |
| USD | $1,234.56 • $ 1234.56 • 1,234.56 USD |
| EUR | €1.234,56 • 1.234,56 EUR • 1234,56 euros |
| GBP | £1,234.56 • 1,234.56 GBP • 1234.56 pounds |

## Customization

### Modifying Colors

Edit `content.css` to change the tooltip appearance:

```css
.price-hours-tooltip {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  /* Change colors here */
}
```

### Adding Currencies

Edit `content.js` and add your currency to the `currencyPatterns` object:

```javascript
NEW_CURRENCY: {
  symbols: ['¤', 'NEW'],
  regex: /¤\s*[\d.,]+/gi,
  extract: /[\d.,]+/,
  decimal: '.',
  thousand: ','
}
```

## Privacy

This extension:
- ✅ Stores settings locally using Chrome Storage API
- ✅ Only runs on pages you visit
- ❌ Does NOT collect any personal data
- ❌ Does NOT send data to external servers
- ❌ Does NOT track your browsing

## Contributing

Feel free to submit issues and pull requests! Ideas for improvements:

- [ ] Firefox support
- [ ] More currencies
- [ ] Options to show/hide on specific sites
- [ ] Different display formats
- [ ] Net salary (after taxes) calculation

## License

MIT License - Feel free to use, modify, and distribute!

---

Made with ❤️ to help you think twice before impulse purchases!
