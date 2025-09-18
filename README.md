
# Wedding Studio Frontend

This is the frontend for the Wedding Studio AI platform, built with React and TypeScript. It provides a modern, mobile-optimized, and accessible user interface for AI-powered wedding video generation and management.

## Features
- Progressive Web App (PWA) with offline support
- Responsive, mobile-first design
- Real-time updates via WebSocket
- User authentication and dashboard
- Asset management, moodboards, and analytics
- Payment and credit management

## Getting Started

### Prerequisites
- Node.js 16+ and npm

### Setup
1. Install dependencies:
	```bash
	npm install
	```
2. Start the development server:
	```bash
	npm start
	```
	The app will be available at [http://localhost:3000](http://localhost:3000).

### Build for Production
```bash
npm run build
```
The production build will be in the `build/` directory.

### Run Tests
```bash
npm test
```

## Project Structure

```
src/
  components/    # Reusable UI components
  pages/         # Application pages
  services/      # API and business logic
  hooks/         # Custom React hooks
  contexts/      # React context providers
  styles/        # CSS and Tailwind styles
  utils/         # Utility functions
  types/         # TypeScript types
```

## Environment Variables
Create a `.env` file in the root of the `frontend/` directory for any frontend environment variables (see `.env.example` if available). **Do not commit real secrets.**

## API Integration
The frontend communicates with the backend API (default: `http://localhost:8000`). Ensure the backend is running for full functionality.

## Learn More
- [React Documentation](https://reactjs.org/)
- [Create React App Docs](https://facebook.github.io/create-react-app/docs/getting-started)
- [Tailwind CSS](https://tailwindcss.com/)

---

**For full-stack setup instructions, see the main project README.**
