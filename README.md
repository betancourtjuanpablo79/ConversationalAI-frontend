# Conversational AI Job Search - Frontend

## Overview

Angular-based conversational interface for AI-powered job search. Users can chat with an AI assistant to find job opportunities from multiple sources (Indeed, LinkedIn, etc.). JP

## Features

- 💬 Real-time chat interface with AI assistant
- 🎤 Voice input support (optional)
- 🔍 Intelligent job search and filtering
- 📋 Job results display with rich cards
- 🔗 Direct links to original job postings
- 📊 Search history and saved searches
- 🎨 Modern, responsive UI with Angular Material

## Architecture

```
src/
├── app/
│   ├── core/              # Singleton services, guards, interceptors
│   │   ├── services/
│   │   │   ├── api.service.ts
│   │   │   ├── chat.service.ts
│   │   │   └── auth.service.ts
│   │   └── interceptors/
│   ├── features/
│   │   ├── chat/          # Chat feature module
│   │   │   ├── components/
│   │   │   ├── services/
│   │   │   └── models/
│   │   ├── jobs/          # Jobs display module
│   │   └── search-history/
│   ├── shared/            # Shared components, directives, pipes
│   └── layouts/           # App layouts
└── environments/
```

## Tech Stack

- **Angular 17+** with standalone components
- **Angular Material** for UI components
- **RxJS** for reactive programming
- **TypeScript** for type safety
- **SignalR** for real-time chat
- **SCSS** for styling

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Angular CLI: `npm install -g @angular/cli`

### Installation

```bash
npm install
```

### Development Server

```bash
ng serve
# Navigate to http://localhost:4200/
```

### Build

```bash
ng build --configuration production
```

## Configuration

Update `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5000/api',
  chatHubUrl: 'http://localhost:5000/hubs/chat'
};
```

## Key Components

### ChatComponent

Main conversational interface. Handles:

- User message input
- AI response streaming
- Message history display
- Job result cards rendering

### JobCardComponent

Displays individual job postings with:

- Title, company, location
- Salary range (if available)
- Key requirements preview
- Apply/View details actions

### SearchHistoryComponent

Tracks and displays previous searches for quick access.

## API Integration

The frontend communicates with the .NET backend via:

- **REST API** for job searches and data retrieval
- **SignalR Hub** for real-time chat streaming

Example chat service:

```typescript
async sendMessage(message: string): Promise<void> {
  await this.hubConnection.invoke('SendMessage', message);
}
```

## State Management

Uses Angular services with RxJS BehaviorSubjects for state management:

- Chat messages
- Active search results
- User preferences

## Testing

```bash
# Unit tests
ng test

# E2E tests
ng e2e
```

## Deployment

Built for deployment to:

- Azure Static Web Apps
- Azure App Service
- Docker containers

## Best Practices

- Standalone components for better tree-shaking
- OnPush change detection strategy
- Lazy loading for feature modules
- Reactive forms with validation
- Error boundaries and loading states
- Accessibility (WCAG 2.1 AA)

## Related Repositories

- [Backend API](../2-backend-dotnet-api)
- [RAG Architecture](../3-rag-ai-architecture)
- [Automation Agents](../4-automation-agentic-workflow)
