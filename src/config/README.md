# Environment Configuration

## Setup

All API configuration is centralized in this directory.

### Files

- **constants.ts** - Central configuration for API endpoints, storage keys, and error messages
- **.env** - Environment variables (not tracked in git)
- **.env.example** - Example environment configuration

## Environment Variables

The following environment variables can be configured in `.env`:

- `VITE_API_BASE` - Base URL for API requests (defaults to production)

## Usage

Import constants from `@/config/constants`:

```typescript
import { API_BASE, API_ENDPOINTS, TOKEN_STORAGE_KEY } from '../config/constants';
```

## Environments

### Development
```
VITE_API_BASE=http://localhost:8000/api
```

### Staging
```
VITE_API_BASE=https://api.staging.azurewebsites.net/api
```

### Production
```
VITE_API_BASE=https://lx-sat.azurewebsites.net/api
```

## Important

- Never commit `.env` to git (it's in .gitignore)
- Use `.env.example` as a template
- Copy `.env.example` to `.env` and update values for your environment
