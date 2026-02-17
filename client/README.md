# Masar Advisor - Client (Frontend)

A modern React-based frontend application for route planning and navigation.

## 🚀 Features

- **Home Page**: Hero section with search functionality and feature overview
- **Saved Places**: Manage favorite locations with filtering and CRUD operations
- **Maps & Network**: Interactive map view with layer controls and network statistics
- **Empty Route Result**: User-friendly empty state with suggestions
- **Admin Dashboard**: Comprehensive admin panel with statistics and monitoring

## 🛠️ Tech Stack

- **React 18** - UI library
- **React Router v6** - Client-side routing
- **Vite** - Build tool and dev server
- **CSS3** - Modern styling with glass morphism effects

## 📁 Project Structure

```
client/
├── src/
│   ├── components/
│   │   ├── Layout.jsx          # Main layout with navigation
│   │   └── Layout.css
│   ├── pages/
│   │   ├── Home.jsx             # Landing page
│   │   ├── Home.css
│   │   ├── SavedPlaces.jsx      # Saved locations management
│   │   ├── SavedPlaces.css
│   │   ├── MapsNetwork.jsx      # Maps and network view
│   │   ├── MapsNetwork.css
│   │   ├── EmptyRouteResult.jsx # Empty state page
│   │   ├── EmptyRouteResult.css
│   │   ├── AdminDashboard.jsx   # Admin panel
│   │   └── AdminDashboard.css
│   ├── App.jsx                  # Main app component with routing
│   ├── App.css
│   ├── main.jsx                 # Application entry point
│   └── index.css                # Global styles
├── index.html                   # HTML template
├── vite.config.js              # Vite configuration
└── package.json                # Dependencies
```

## 🎨 Design Features

- **Modern Dark Theme**: Sleek dark mode with cyan accent colors
- **Glass Morphism**: Frosted glass effects on cards and navigation
- **Responsive Design**: Mobile-first approach with breakpoints
- **Smooth Animations**: Hover effects and transitions
- **Gradient Accents**: Eye-catching gradients for CTAs and highlights

## 🚦 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Navigate to the client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

The production-ready files will be in the `dist/` directory.

## 🗺️ Routes

- `/` - Home page
- `/saved-places` - Saved Places management
- `/maps-network` - Maps & Network view
- `/empty-route` - Empty Route Result
- `/admin` - Admin Dashboard

## 🎯 API Integration

The app is configured to proxy API requests to `http://localhost:5000`. Update the proxy configuration in `vite.config.js` if your backend runs on a different port.

## 🎨 Customization

### Color Scheme

The color scheme is defined in CSS variables in `src/index.css`:

```css
--primary-color: #68d1e9;
--secondary-color: #4a90e2;
--background-dark: #0f0f23;
--background-light: #1a1a2e;
```

### Adding New Pages

1. Create component in `src/pages/YourPage.jsx`
2. Create styles in `src/pages/YourPage.css`
3. Add route in `src/App.jsx`
4. Add navigation link in `src/components/Layout.jsx`

## 📝 License

Copyright © 2026 Masar Advisor. All rights reserved.
