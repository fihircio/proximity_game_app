# Proximity Sensor Game System

A complete hardware-software solution for an interactive hold-strength game displayed on a 49-inch touchscreen. Players grip a hanger and compete for prizes based on hold duration, with real-time leaderboard tracking and automatic cloud synchronization.

## Features

- **Real-Time Timer**: Millisecond-precision hold duration tracking
- **Touch-Optimized UI**: Designed for 49-inch touchscreen displays
- **Leaderboard System**: Top 10 scores with real-time updates
- **Prize Dispensing**: Automatic prize mechanism control based on hold time
- **Offline-First**: Local data storage with automatic cloud sync
- **Admin Dashboard**: Configurable game settings and sync management
- **Arduino Integration**: Proximity sensor detection and prize dispenser control
- **Responsive Design**: Works seamlessly across different screen sizes

## Quick Start

### Prerequisites

- Node.js v18+
- npm or pnpm
- MySQL/TiDB database
- Arduino Uno with proximity sensor
- 49-inch touchscreen display (optional, works on any screen)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd proximity_game_app

# Install dependencies
pnpm install

# Set up the database
pnpm db:push

# Start the development server
pnpm dev
```

The application will be available at `http://localhost:3000`

## Project Structure

```
proximity_game_app/
├── client/                 # React frontend application
│   ├── src/
│   │   ├── pages/         # Game, Admin, Home pages
│   │   ├── components/    # Reusable UI components
│   │   ├── lib/           # tRPC client setup
│   │   └── App.tsx        # Route definitions
│   └── public/            # Static assets
├── server/                # Node.js backend
│   ├── routers.ts         # tRPC procedure definitions
│   ├── db.ts              # Database query helpers
│   ├── sync.ts            # Cloud synchronization
│   ├── arduino.ts         # Arduino communication
│   └── _core/             # Framework internals
├── drizzle/               # Database schema
│   └── schema.ts          # Table definitions
├── arduino_firmware/      # Arduino sketch
│   └── proximity_game_sensor.ino
├── SETUP_GUIDE.md         # Hardware and software setup
├── ARCHITECTURE.md        # Technical architecture
├── userGuide.md           # User documentation
└── package.json           # Dependencies
```

## Game Flow

1. **Home Page**: Players see game information and click "Start Playing Now"
2. **Instructions**: Game rules and prize structure are displayed
3. **Ready State**: System waits for proximity sensor detection
4. **Hold Phase**: Timer starts when hand is detected, counts in MM:SS.mmm format
5. **Release Phase**: Timer stops when hand is released
6. **Form Entry**: Player enters name, email, and phone number
7. **Result Display**: Shows hold time and prize status
8. **Leaderboard**: Top 10 scores displayed with player highlighted

## Prize Structure

| Hold Time | Prize | Dispenser Duration |
|-----------|-------|-------------------|
| ≥ 30 seconds | Main Prize | 500ms pulse |
| 15-29 seconds | Consolation Prize | 200ms pulse |
| < 15 seconds | No Prize | - |

## Hardware Setup

### Components Required

- Arduino Uno microcontroller
- Proximity Sensor (Sharp IR or Ultrasonic)
- Relay Module (for prize dispenser control)
- USB cable for Arduino programming
- 5V power supply
- 49-inch touchscreen display
- Computer/Kiosk PC

### Arduino Wiring

```
Arduino Uno Pin Configuration:
- A0 (Analog Input) → Proximity Sensor Output
- Pin 13 (Digital Output) → Relay Module Control
- GND → Common Ground
- 5V → Power Supply
```

### Arduino Firmware Upload

1. Open Arduino IDE
2. Load `arduino_firmware/proximity_game_sensor.ino`
3. Select Board: Arduino Uno
4. Select Port: COM3 (Windows) or /dev/ttyUSB0 (Linux)
5. Click Upload

## Configuration

### Environment Variables

Create a `.env.local` file with:

```env
DATABASE_URL=mysql://user:password@localhost:3306/proximity_game
VITE_APP_ID=your_app_id
VITE_APP_TITLE=Proximity Sensor Game
CLOUD_API_URL=https://your-cloud-api.com
CLOUD_API_KEY=your_api_key
```

### Game Settings

Access the admin panel at `/admin` to configure:

- Main Prize Threshold (default: 30 seconds)
- Consolation Prize Threshold (default: 15 seconds)
- Maximum Hold Time (default: 300 seconds)
- Game Enable/Disable toggle

## Database Schema

### gameScores Table

Stores player game results with fields for name, email, phone, hold time, prize status, and sync status.

### systemSettings Table

Stores configurable game parameters including prize thresholds and maximum hold time.

### users Table

Stores user authentication data and admin roles.

## API Endpoints (tRPC)

### Public Procedures

- `game.recordScore()` - Record a new game score
- `game.getLeaderboard()` - Fetch top 10 scores
- `game.getSettings()` - Get current game configuration

### Admin Procedures (Protected)

- `game.updateSettings()` - Modify game configuration
- `game.getPendingScores()` - View scores awaiting cloud sync
- `game.markScoreSynced()` - Mark score as synced

## Cloud Synchronization

The system implements automatic cloud sync with offline-first architecture:

1. Scores stored locally with `syncStatus="pending"`
2. CloudSyncManager checks for pending scores every 30 seconds
3. Scores automatically synced to cloud API when online
4. Failed syncs retry with exponential backoff
5. Admin panel shows sync queue and status

## Troubleshooting

### Arduino Connection Issues

- Verify USB cable is properly connected
- Check COM port in Device Manager (Windows)
- Update Arduino drivers if necessary
- Ensure baud rate is 9600

### Proximity Sensor Not Detecting

- Verify sensor wiring to pin A0
- Check sensor power supply (5V)
- Calibrate HOLD_THRESHOLD value in firmware
- Test with Arduino Serial Monitor

### Database Connection Failed

- Verify DATABASE_URL is correct
- Ensure MySQL service is running
- Check network connectivity to database
- Run `pnpm db:push` to create tables

## Development

### Build for Production

```bash
# Build the application
pnpm build

# Start production server
pnpm start
```

### Build Standalone Executable

```bash
# Install Electron and build tools
pnpm add -D electron electron-builder

# Build executable
pnpm build:electron
```

## Documentation

- **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** - Complete hardware and software setup instructions
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Technical architecture and design patterns
- **[userGuide.md](./userGuide.md)** - User-facing documentation

## Technologies Used

### Frontend
- React 19
- TypeScript
- Tailwind CSS
- shadcn/ui components
- tRPC client

### Backend
- Node.js
- Express
- tRPC
- Drizzle ORM
- MySQL/TiDB

### Hardware
- Arduino Uno
- Proximity Sensor (Sharp IR or Ultrasonic)
- Relay Module

## License

This project is proprietary software. All rights reserved.

## Support

For issues, questions, or feature requests, contact Manus AI support or visit the documentation files included in the project.

## Version History

- **v1.0.0** (November 2025) - Initial release with complete game system, admin panel, and cloud sync

---

**Created by**: Manus AI  
**Last Updated**: November 2025
