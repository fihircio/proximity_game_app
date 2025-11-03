# Proximity Sensor Game System - Technical Architecture

## System Overview

The Proximity Sensor Game System is built on a modern web stack with hardware integration. The architecture follows a client-server model with offline-first capabilities and real-time data synchronization.

```
┌─────────────────────────────────────────────────────────────┐
│                    49-inch Touchscreen                       │
│                   (React Web Application)                    │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              Node.js/Express Backend Server                  │
│         (tRPC API, Database, Cloud Sync Manager)             │
└────────────────────────┬────────────────────────────────────┘
                         │
         ┌───────────────┼───────────────┐
         ▼               ▼               ▼
    ┌─────────┐   ┌──────────┐   ┌──────────────┐
    │ MySQL   │   │ Arduino  │   │ Cloud API    │
    │Database │   │ (Serial) │   │ (Optional)   │
    └─────────┘   └──────────┘   └──────────────┘
                         │
         ┌───────────────┼───────────────┐
         ▼               ▼               ▼
    ┌──────────┐  ┌──────────┐  ┌──────────────┐
    │Proximity │  │  Relay   │  │ Prize        │
    │ Sensor   │  │ Module   │  │ Dispenser    │
    └──────────┘  └──────────┘  └──────────────┘
```

## Component Architecture

### 1. Frontend (React + TypeScript)

**Location**: `client/src/`

The frontend is a single-page application (SPA) built with React 19 and Tailwind CSS, optimized for touchscreen interaction.

#### Key Pages

- **Home.tsx**: Landing page with game information and navigation
- **Game.tsx**: Main game interface with timer and leaderboard
- **Admin.tsx**: Administrative dashboard for settings management

#### State Management

- Uses React hooks for local state management
- tRPC for server state synchronization
- React Query for caching and data fetching

#### UI Components

- Built with shadcn/ui component library
- Tailwind CSS for responsive styling
- Touch-optimized button sizes (minimum 48x48 pixels)
- Large, readable fonts for 49-inch display

### 2. Backend Server (Node.js/Express)

**Location**: `server/`

The backend provides tRPC procedures for game operations and manages database interactions.

#### Key Modules

**routers.ts**: tRPC procedure definitions
```typescript
game.recordScore()      // Record player score
game.getLeaderboard()   // Fetch top 10 scores
game.getSettings()      // Get game configuration
game.updateSettings()   // Admin: update settings
game.getPendingScores() // Admin: view sync queue
game.markScoreSynced()  // Admin: mark score synced
```

**db.ts**: Database query helpers
```typescript
recordGameScore()        // Insert score into database
getTopScores()          // Query leaderboard
getSystemSettings()     // Fetch game configuration
updateSystemSettings()  // Update game settings
getPendingScores()      // Query unsynced scores
markScoreSynced()       // Mark score as synced
```

**sync.ts**: Cloud synchronization manager
```typescript
CloudSyncManager.startAutoSync()      // Begin periodic sync
CloudSyncManager.syncPendingScores()  // Manually trigger sync
CloudSyncManager.checkConnectivity()  // Check internet status
```

**arduino.ts**: Arduino serial communication
```typescript
ArduinoManager.connect()              // Connect to serial port
ArduinoManager.dispensePrize()        // Trigger main prize
ArduinoManager.dispenseConsolationPrize() // Trigger consolation
```

### 3. Database Schema

**Location**: `drizzle/schema.ts`

#### Tables

**users**
- Stores user authentication and role information
- Fields: id, openId, name, email, loginMethod, role, createdAt, updatedAt, lastSignedIn

**gameScores**
- Stores player game results and performance data
- Fields: id, playerName, playerEmail, playerPhone, holdTime, prizeStatus, prizeDispensed, syncStatus, createdAt, updatedAt

**systemSettings**
- Stores game configuration and thresholds
- Fields: id, mainPrizeThreshold, consolationPrizeThreshold, maxHoldTime, gameEnabled, updatedAt

### 4. Arduino Firmware

**Location**: `arduino_firmware/proximity_game_sensor.ino`

The Arduino firmware runs on the Arduino Uno and manages sensor input/output.

#### Serial Protocol

**Incoming Commands** (from application to Arduino):
- `P\n` - Dispense main prize (500ms pulse)
- `C\n` - Dispense consolation prize (200ms pulse)

**Outgoing Messages** (from Arduino to application):
- `H\n` - Hold detected (hand present)
- `R\n` - Release detected (hand removed)
- `D500\n` - Dispense confirmation (duration in milliseconds)

#### Configuration

```cpp
const int PROXIMITY_SENSOR_PIN = A0;    // Analog input
const int PRIZE_DISPENSER_PIN = 13;     // Digital output
const int HOLD_THRESHOLD = 300;         // Sensor threshold
```

## Data Flow

### Game Score Recording Flow

```
1. Player releases hanger
   ↓
2. Arduino sends "R" command
   ↓
3. Frontend stops timer and displays form
   ↓
4. Player enters name, email, phone
   ↓
5. Frontend calls trpc.game.recordScore()
   ↓
6. Backend calculates prize status based on settings
   ↓
7. Score inserted into gameScores table with syncStatus="pending"
   ↓
8. Frontend displays result and leaderboard
   ↓
9. CloudSyncManager picks up pending score
   ↓
10. Score synced to cloud API (if configured)
   ↓
11. syncStatus updated to "synced"
```

### Leaderboard Update Flow

```
1. Frontend calls trpc.game.getLeaderboard()
   ↓
2. Backend queries top 10 scores from gameScores table
   ↓
3. Results sorted by holdTime (descending)
   ↓
4. Frontend displays leaderboard with player highlighted
   ↓
5. Real-time updates via React Query invalidation
```

### Admin Settings Update Flow

```
1. Admin accesses /admin page
   ↓
2. Frontend loads current settings via trpc.game.getSettings()
   ↓
3. Admin modifies thresholds
   ↓
4. Frontend calls trpc.game.updateSettings()
   ↓
5. Backend verifies admin role
   ↓
6. Settings updated in systemSettings table
   ↓
7. New settings applied to future score calculations
```

## Communication Protocols

### Serial Communication (Arduino ↔ Application)

- **Baud Rate**: 9600
- **Data Bits**: 8
- **Stop Bits**: 1
- **Parity**: None
- **Flow Control**: None

### HTTP/HTTPS (Frontend ↔ Backend)

- **Protocol**: HTTP/2 with TLS
- **API Format**: tRPC (TypeScript RPC)
- **Serialization**: JSON with SuperJSON for Date/Buffer support
- **Authentication**: Session cookies with JWT

### Cloud Sync (Backend → Cloud API)

- **Protocol**: HTTPS
- **Method**: POST
- **Authentication**: Bearer token
- **Payload**: JSON with score data

## Offline-First Architecture

The system is designed to function completely offline with automatic sync when connectivity is restored.

### Local Storage

- All game scores stored in local MySQL database
- No data loss if internet is unavailable
- Automatic retry queue for failed syncs

### Sync Queue

1. Scores marked as `syncStatus="pending"` when created
2. CloudSyncManager checks for pending scores every 30 seconds
3. Attempts to sync each score to cloud API
4. On success: `syncStatus` updated to `synced`
5. On failure: Retries up to 3 times with exponential backoff

### Connectivity Detection

```typescript
// Check internet connectivity
const isOnline = await cloudSyncManager.checkConnectivity();

// Automatically trigger sync when online
if (isOnline) {
  await cloudSyncManager.syncPendingScores();
}
```

## Security Architecture

### Authentication & Authorization

- **OAuth Integration**: Manus OAuth for user authentication
- **Role-Based Access Control**: Admin vs. User roles
- **Protected Procedures**: Admin-only endpoints require role verification
- **Session Management**: Secure HTTP-only cookies

### Data Protection

- **Database**: Encrypted connections with SSL/TLS
- **API Communication**: HTTPS for all external requests
- **Input Validation**: Zod schema validation on all inputs
- **SQL Injection Prevention**: Parameterized queries via Drizzle ORM

### Arduino Security

- **Serial Port Restrictions**: Only specific commands allowed
- **Command Validation**: Whitelist of valid commands (P, C)
- **Error Handling**: Graceful degradation on invalid input

## Performance Optimization

### Frontend Optimization

- **Code Splitting**: Lazy-loaded pages
- **Image Optimization**: Responsive images with proper sizing
- **Bundle Size**: Tree-shaking and minification
- **Caching**: Service workers for offline support

### Backend Optimization

- **Database Indexing**: Indexes on frequently queried columns
- **Query Optimization**: Efficient Drizzle ORM queries
- **Connection Pooling**: Reusable database connections
- **Caching**: Redis for session management

### Touchscreen Optimization

- **Touch Events**: Optimized for capacitive touchscreens
- **Debouncing**: Prevents multiple rapid inputs
- **Haptic Feedback**: Optional vibration feedback (if supported)
- **Large Touch Targets**: Minimum 48x48 pixel buttons

## Scalability Considerations

### Horizontal Scaling

- Stateless backend servers can be load-balanced
- Database replication for high availability
- Cloud sync can handle multiple instances

### Vertical Scaling

- Increase server resources for higher throughput
- Database optimization for large score volumes
- Caching strategies to reduce database load

## Deployment Architecture

### Development Environment

- Local Node.js server on port 3000
- Local MySQL database
- Hot module reloading for rapid development

### Production Environment

- Docker containerization for consistency
- Kubernetes orchestration for scaling
- CDN for static asset delivery
- Load balancer for traffic distribution
- Automated backups and disaster recovery

### Standalone Executable (Electron)

- Bundled Node.js runtime
- Embedded database (SQLite or local MySQL)
- Offline-capable with local sync queue
- Auto-update mechanism

## Monitoring & Logging

### Application Logging

- Server logs: Request/response, errors, sync status
- Client logs: User actions, errors, performance metrics
- Database logs: Query performance, connection issues

### Metrics & Analytics

- Game statistics: Total plays, average hold time, prize distribution
- System health: Server uptime, database performance, sync success rate
- User engagement: Leaderboard views, repeat players

## Future Enhancements

1. **Real-Time Leaderboard**: WebSocket for live updates
2. **Multi-Language Support**: i18n for international venues
3. **Advanced Analytics**: Detailed player statistics and trends
4. **Mobile Companion App**: Remote admin management
5. **Payment Integration**: Prize fulfillment tracking
6. **AI-Powered Difficulty**: Adaptive thresholds based on player skill

---

**Version**: 1.0.0  
**Last Updated**: November 2025  
**Author**: Manus AI
