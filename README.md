# Control de Subscripciones

A lightweight, offline-first Progressive Web App (PWA) for tracking recurring subscriptions and managing monthly spending.

## Features

- 📱 **Mobile-first design** - Optimized for 360×640px viewport
- 🔄 **Offline-first** - Works without internet after initial load
- 📊 **Subscription tracking** - Track name, price, billing period, and renewal dates
- 💰 **Spending insights** - Calculate monthly and yearly totals
- 🎨 **Dark/Light themes** - Automatic based on system preference
- 📲 **PWA installable** - Add to home screen like a native app
- 🏪 **Zero backend** - All data stored locally using IndexedDB

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: CSS Modules with mobile-first responsive design
- **Storage**: localforage (IndexedDB with localStorage fallback)
- **PWA**: vite-plugin-pwa (Workbox service worker)
- **Testing**: Vitest + React Testing Library + Playwright

## Getting Started

### Prerequisites

- Node.js 20.15.1+ (see `.nvmrc`)
- npm or pnpm

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd subscription-tracker

# Install Node.js version (if using mise)
mise install

# Install dependencies
npm install

# Start development server
npm run dev
```

### Available Scripts

- `npm run dev` - Start development server with HMR
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally
- `npm run test` - Run unit tests with Vitest
- `npm run test:coverage` - Run tests with coverage report
- `npm run e2e` - Run end-to-end tests with Playwright
- `npm run lint` - Run ESLint

### PWA Development

The app is configured as a PWA with:

- Web App Manifest with proper icons and metadata
- Service Worker for offline caching
- Installable on mobile devices via "Add to Home Screen"
- Offline fallback for navigation requests

#### Required PWA Icons

Place these icons in the `/public` directory:

- `favicon.ico` - Standard favicon
- `apple-touch-icon.png` - Apple touch icon (180×180)
- `pwa-192x192.png` - PWA icon (192×192)
- `pwa-512x512.png` - PWA icon (512×512)
- `masked-icon.svg` - Safari mask icon

## Project Structure

```
src/
├── components/          # React components
├── services/           # Data layer (localforage)
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
├── test/               # Test setup
├── App.tsx             # Main app component
├── main.tsx            # App entry point
└── index.css           # Global styles

tests/                  # E2E tests
public/                 # Static assets
```

## Data Model

Subscriptions are stored locally with the following structure:

```typescript
interface Subscription {
  id: string;            // UUID v4
  name: string;          // "Netflix", "iCloud+", etc.
  price: number;         // stored in minor units (cents)
  currency: string;      // ISO 4217 (EUR)
  period: 'daily' | 'weekly' | 'monthly' | 'yearly';
  renewsOn: string;      // ISO 8601 date (YYYY-MM-DD)
  category?: string;     // "Streaming", "Utilities", etc.
  notes?: string;        // optional free‑text
  createdAt: string;     // ISO 8601 timestamp
  updatedAt: string;     // ISO 8601 timestamp
}
```

## Browser Support

- **iOS/iPadOS**: Safari 15+
- **Android**: Chrome 11+, Edge
- **Desktop**: Chrome, Firefox, Safari, Edge (recent versions)

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Roadmap

- [x] **M1 - Scaffold** (Jul 5, 2025): Vite project, CSS baseline, routing
- [ ] **M2 - Storage & CRUD** (Jul 19, 2025): Data layer, CRUD operations
- [ ] **M3 - PWA Shell** (Aug 2, 2025): Manifest, service worker, offline
- [ ] **M4 - Polish** (Aug 16, 2025): Dark mode, responsive QA, a11y
- [ ] **M5 - Stretch** (TBD): Notifications, analytics, sync

---

## Development Notes

### React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

### Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      ...tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      ...tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      ...tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
