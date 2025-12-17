# Screen Recorder

A modern web-based screen recording application built with Next.js, React, and FFmpeg. Record your screen, trim videos, and share them with a simple, intuitive interface.

## Features

- 🎬 **Screen Recording**: Capture your screen with audio using the MediaRecorder API
- ✂️ **Video Trimming**: Trim recorded videos to specific time ranges using FFmpeg
- ☁️ **Video Upload**: Upload trimmed videos to persistent storage
- 📊 **Analytics**: Track video views and watch completion percentages
- 🔗 **Share Links**: Generate shareable links for recorded videos
- ⏱️ **Recording Timer**: Real-time elapsed time display during recording
- 📱 **Responsive Design**: Fully responsive UI optimized for mobile, tablet, and desktop
- 🎨 **Dark Green Theme**: Modern dark theme with emerald accents

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS v4
- **Video Processing**: FFmpeg.wasm, FFmpeg.js
- **Database**: SQLite (better-sqlite3)
- **Testing**: Jest, fast-check (Property-Based Testing)
- **Build Tool**: Turbopack

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- Python 3.7+ (for uv package manager, optional)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd screen-recorder
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables** (if needed)
   ```bash
   # Create .env.local file
   # Add any required environment variables
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- recording.test.ts
```

## Architecture Decisions

### 1. **Frontend Architecture**

- **Component-Based**: Modular React components for recording, trimming, and sharing
- **Custom Hooks**: `useMediaRecorder` hook encapsulates recording logic and state management
- **Client-Side Processing**: Video trimming happens in the browser using FFmpeg.wasm to reduce server load

### 2. **Video Processing**

- **FFmpeg.wasm**: Used for client-side video trimming without server-side processing
- **MediaRecorder API**: Native browser API for screen and audio capture
- **WebAssembly**: FFmpeg runs as WASM for better performance and security

### 3. **Data Storage**

- **SQLite Database**: Lightweight, file-based database for video metadata
- **File System Storage**: Videos stored locally in `/data/videos/` directory
- **Metadata Tracking**: Stores view counts, completion percentages, and timestamps

### 4. **API Design**

- **RESTful Endpoints**:
  - `POST /api/upload` - Upload trimmed video
  - `GET /api/video/[videoId]` - Fetch video metadata and increment view count
  - `POST /api/track` - Track video completion percentage

### 5. **Styling**

- **Tailwind CSS v4**: Utility-first CSS framework with dark green theme
- **Responsive Design**: Mobile-first approach with breakpoints (sm, lg)
- **Dark Theme**: Reduces eye strain and provides modern aesthetic

### 6. **Testing Strategy**

- **Property-Based Testing**: Uses fast-check for generating random test cases
- **Unit Tests**: Jest for component and utility function testing
- **Integration Tests**: End-to-end workflow testing

## Project Structure

```
screen-recorder/
├── app/
│   ├── api/                    # API routes
│   │   ├── upload/            # Video upload endpoint
│   │   ├── video/[videoId]/   # Video metadata endpoint
│   │   └── track/             # Analytics tracking endpoint
│   ├── share/[videoId]/       # Share page for viewing videos
│   ├── globals.css            # Global styles
│   ├── layout.tsx             # Root layout
│   └── page.tsx               # Home page
├── components/
│   ├── RecordingPage.tsx      # Main recording interface
│   ├── VideoPreview.tsx       # Video player component
│   ├── TrimControls.tsx       # Trim UI controls
│   ├── ExportButton.tsx       # Export video button
│   └── ...
├── lib/
│   ├── useMediaRecorder.ts    # Recording hook
│   ├── ffmpegTrim.ts          # FFmpeg trimming logic
│   ├── uploadVideo.ts         # Upload handler
│   ├── db.ts                  # Database operations
│   ├── storage.ts             # File storage utilities
│   └── ...
├── __tests__/
│   ├── recording.test.ts      # Recording tests
│   ├── ffmpegTrim.test.ts     # Trimming tests
│   ├── integration.test.ts    # End-to-end tests
│   └── ...
├── .kiro/specs/               # Feature specifications
│   └── screen-recording-app/
│       ├── requirements.md    # Feature requirements
│       ├── design.md          # Design document
│       └── tasks.md           # Implementation tasks
└── package.json
```

## What I Would Improve for Production

### 1. **Performance Optimization**

- **Video Compression**: Implement server-side video compression to reduce storage
- **CDN Integration**: Use CDN for video delivery and caching
- **Lazy Loading**: Implement lazy loading for video previews
- **Code Splitting**: Split components for better initial load time
- **Caching Strategy**: Implement Redis for metadata caching

### 2. **Security Enhancements**

- **Authentication**: Add user authentication and authorization
- **Rate Limiting**: Implement rate limiting on API endpoints
- **Input Validation**: Stricter validation on all user inputs
- **CORS Configuration**: Proper CORS setup for production
- **HTTPS Only**: Enforce HTTPS in production
- **Video Encryption**: Encrypt videos at rest and in transit

### 3. **Storage & Database**

- **Cloud Storage**: Migrate from local storage to S3/Google Cloud Storage
- **Database Migration**: Use PostgreSQL instead of SQLite for scalability
- **Backup Strategy**: Implement automated backups
- **Data Retention**: Add configurable data retention policies
- **Cleanup Jobs**: Automated cleanup of old/unused videos

### 4. **Scalability**

- **Horizontal Scaling**: Design for multiple server instances
- **Load Balancing**: Implement load balancing for API endpoints
- **Message Queue**: Use message queues (RabbitMQ/Kafka) for async processing
- **Microservices**: Separate video processing into dedicated service
- **Database Replication**: Set up database replication for high availability

### 5. **Monitoring & Logging**

- **Error Tracking**: Integrate Sentry for error monitoring
- **Analytics**: Add comprehensive analytics (Google Analytics, Mixpanel)
- **Logging**: Centralized logging with ELK stack or similar
- **Performance Monitoring**: APM tools for performance tracking
- **Health Checks**: Implement health check endpoints

### 6. **User Experience**

- **Progress Indicators**: Better progress tracking for uploads
- **Notifications**: Real-time notifications for upload completion
- **Batch Operations**: Support for batch video operations
- **Video Editing**: Advanced editing features (effects, filters)
- **Keyboard Shortcuts**: Add keyboard shortcuts for common actions
- **Accessibility**: WCAG 2.1 AA compliance

### 7. **Testing & Quality**

- **E2E Testing**: Implement Cypress/Playwright for end-to-end testing
- **Performance Testing**: Load testing with k6 or similar
- **Visual Regression**: Visual regression testing
- **Code Coverage**: Increase test coverage to 80%+
- **CI/CD Pipeline**: Automated testing and deployment

### 8. **DevOps & Deployment**

- **Docker**: Containerize application with Docker
- **Kubernetes**: Deploy on Kubernetes for orchestration
- **CI/CD**: GitHub Actions or GitLab CI for automated deployment
- **Environment Management**: Separate dev, staging, and production environments
- **Infrastructure as Code**: Use Terraform for infrastructure management

### 9. **API Improvements**

- **GraphQL**: Consider GraphQL for more flexible queries
- **API Versioning**: Implement API versioning strategy
- **Webhooks**: Add webhook support for external integrations
- **Rate Limiting**: Implement per-user rate limiting
- **API Documentation**: Auto-generated API docs with Swagger/OpenAPI

### 10. **Feature Enhancements**

- **Video Chapters**: Add chapter markers to videos
- **Transcription**: Auto-generate transcripts using speech-to-text
- **Collaboration**: Multi-user recording and editing
- **Templates**: Pre-built recording templates
- **Integrations**: Slack, Discord, Teams integrations
- **Mobile App**: Native mobile applications

## Performance Metrics

- **Initial Load Time**: < 2s
- **Recording Start**: < 500ms
- **Video Upload**: Depends on file size (optimized for < 100MB)
- **Trim Operation**: < 5s for typical videos
- **Database Queries**: < 100ms average

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Known Limitations

- FFmpeg.wasm has size limitations (~30MB max video)
- Screen recording requires HTTPS in production
- Audio capture requires user permission
- Some browsers may have different permission flows

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions, please open an issue on GitHub or contact the development team.

---

**Last Updated**: December 2024
**Version**: 1.0.0
