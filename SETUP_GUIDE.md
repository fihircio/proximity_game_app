# Proximity Sensor Game System - Setup Guide

## Overview

The Proximity Sensor Game System is a complete hardware-software solution designed for interactive gaming on a 49-inch touchscreen. This guide covers hardware setup, software installation, configuration, and deployment.

## System Architecture

The system consists of three main components:

1. **Arduino Uno with Proximity Sensor**: Detects hand presence and controls the prize dispenser
2. **Web-Based Game Application**: React + TypeScript frontend with real-time game mechanics
3. **Backend Server**: Node.js/Express with tRPC for data management and cloud sync

## Hardware Requirements

### Components

- **Arduino Uno microcontroller** - Main control unit
- **Proximity Sensor** (Sharp IR or Ultrasonic) - Detects hand presence near the hanger
- **Relay Module** - Controls the prize dispensing mechanism
- **USB Cable** - For Arduino programming and serial communication
- **Power Supply** - 5V/2A for Arduino and relay module
- **49-inch Touchscreen Display** - For game UI
- **Computer/Kiosk PC** - Runs the game application

### Wiring Diagram

```
Arduino Uno Pin Configuration:
- A0 (Analog Input) → Proximity Sensor Output
- Pin 13 (Digital Output) → Relay Module Control
- GND → Common Ground
- 5V → Power Supply (Proximity Sensor)
```

## Software Installation

### Prerequisites

- **Node.js** (v18 or higher)
- **npm** or **pnpm** package manager
- **Arduino IDE** (for uploading firmware)
- **Git** (for version control)

### Step 1: Arduino Firmware Setup

1. Open the Arduino IDE
2. Load the firmware file: `arduino_firmware/proximity_game_sensor.ino`
3. Select Board: **Arduino Uno**
4. Select Port: **COM3** (Windows) or **/dev/ttyUSB0** (Linux)
5. Click **Upload** to program the Arduino

The firmware will initialize with these default settings:
- Baud Rate: 9600
- Hold Threshold: 300 (analog value)
- Prize Dispenser Pin: 13

### Step 2: Application Installation

```bash
# Clone or navigate to the project directory
cd proximity_game_app

# Install dependencies
pnpm install

# Set up the database
pnpm db:push

# Start the development server
pnpm dev
```

### Step 3: Environment Configuration

Create a `.env.local` file in the project root with the following variables:

```env
# Database Connection
DATABASE_URL=mysql://user:password@localhost:3306/proximity_game

# OAuth Configuration (if using Manus Auth)
VITE_APP_ID=your_app_id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://portal.manus.im

# Cloud Sync Configuration (Optional)
CLOUD_API_URL=https://your-cloud-api.com
CLOUD_API_KEY=your_api_key

# Application Settings
VITE_APP_TITLE=Proximity Sensor Game
VITE_APP_LOGO=/logo.png
```

## Configuration

### Game Settings

Access the admin panel at `/admin` to configure:

| Setting | Default | Range | Description |
|---------|---------|-------|-------------|
| Main Prize Threshold | 30 seconds | 1-300 seconds | Minimum hold time for main prize |
| Consolation Prize Threshold | 15 seconds | 1-300 seconds | Minimum hold time for consolation prize |
| Max Hold Time | 300 seconds | 1-600 seconds | Maximum allowed hold duration |
| Game Enabled | Yes | Yes/No | Enable/disable the game |

### Arduino Calibration

The proximity sensor requires calibration based on your specific setup:

1. Open the Arduino Serial Monitor (Tools → Serial Monitor)
2. Set baud rate to **9600**
3. Observe the sensor values with your hand at various distances
4. Adjust `HOLD_THRESHOLD` in the firmware based on your desired detection distance
5. Re-upload the firmware

Example calibration values:
- Sharp IR Sensor: 200-400 (closer = lower value)
- Ultrasonic Sensor: 10-20 cm distance

## Database Setup

### Local Database

The application uses MySQL/TiDB for data storage. The schema includes:

- **users**: User authentication and roles
- **gameScores**: Player scores and performance data
- **systemSettings**: Game configuration

### Cloud Synchronization

The system implements automatic cloud sync with offline-first architecture:

1. Scores are initially stored locally
2. When internet is detected, scores are automatically synced to the cloud
3. Failed syncs are retried automatically every 30 seconds
4. Admin panel shows pending scores awaiting sync

## Running the Application

### Development Mode

```bash
# Start the dev server with hot reload
pnpm dev

# Access at http://localhost:3000
```

### Production Build

```bash
# Build the application
pnpm build

# Start the production server
pnpm start
```

### Electron Desktop Application (Standalone .exe)

To package as a standalone executable:

```bash
# Install Electron and build tools
pnpm add -D electron electron-builder

# Create Electron main process file
# See electron-main.js in the project root

# Build the executable
pnpm build:electron
```

This will generate a `.exe` file in the `dist` folder that runs offline.

## Game Flow

### Player Experience

1. **Instruction Screen**: Player reads game instructions
2. **Ready State**: System waits for hand detection
3. **Hold Phase**: Timer starts when proximity sensor detects hand
4. **Release Phase**: Timer stops when hand is released
5. **Form Entry**: Player enters name, email, and phone number
6. **Result Display**: Shows hold time and prize status
7. **Leaderboard**: Displays top 10 scores with player highlighted

### Prize Dispensing

The system automatically controls prize dispensing based on hold time:

- **Hold ≥ 30 seconds**: Main prize dispenser activated (500ms pulse)
- **Hold 15-29 seconds**: Consolation prize dispenser activated (200ms pulse)
- **Hold < 15 seconds**: No prize

## Troubleshooting

### Arduino Connection Issues

**Problem**: "Arduino not connected" error
- Verify USB cable is properly connected
- Check COM port in Device Manager (Windows) or `/dev/tty*` (Linux)
- Update Arduino drivers if necessary
- Ensure baud rate is set to 9600

### Proximity Sensor Not Detecting

**Problem**: Hold detection not triggering
- Verify sensor wiring to pin A0
- Check sensor power supply (5V)
- Calibrate the `HOLD_THRESHOLD` value
- Test with Serial Monitor to see raw sensor values

### Prize Dispenser Not Activating

**Problem**: Prize mechanism not triggering
- Verify relay module is connected to pin 13
- Check relay power supply
- Test relay with a multimeter
- Ensure Arduino firmware is properly uploaded

### Database Connection Failed

**Problem**: "Cannot connect to database" error
- Verify DATABASE_URL is correct
- Check MySQL/TiDB service is running
- Ensure network connectivity to database server
- Run `pnpm db:push` to create tables

### Cloud Sync Not Working

**Problem**: Scores not syncing to cloud
- Verify CLOUD_API_URL and CLOUD_API_KEY are correct
- Check internet connectivity
- Review admin panel for pending scores
- Check server logs for sync errors

## Performance Optimization

### Touchscreen Optimization

For optimal performance on a 49-inch touchscreen:

1. Enable hardware acceleration in browser
2. Reduce animation complexity for older devices
3. Use touch-optimized button sizes (minimum 48x48 pixels)
4. Test with actual touchscreen before deployment

### Database Optimization

- Archive old scores periodically to maintain performance
- Create indexes on frequently queried columns
- Monitor database size and optimize queries

## Security Considerations

1. **Authentication**: Use strong passwords for admin accounts
2. **Data Privacy**: Ensure GDPR compliance for player data collection
3. **Network Security**: Use HTTPS for cloud sync
4. **Arduino Security**: Disable unnecessary serial commands in production
5. **Database Security**: Enable SSL connections and regular backups

## Maintenance

### Regular Tasks

- **Daily**: Check game functionality and sensor calibration
- **Weekly**: Review leaderboard and sync status
- **Monthly**: Archive old scores and update software
- **Quarterly**: Perform full system backup and security audit

### Backup and Recovery

```bash
# Backup database
mysqldump -u user -p proximity_game > backup.sql

# Restore database
mysql -u user -p proximity_game < backup.sql

# Backup application files
tar -czf proximity_game_backup.tar.gz proximity_game_app/
```

## Support and Documentation

For additional help:

- Review the inline code comments for technical details
- Check the tRPC procedure definitions in `server/routers.ts`
- Consult Arduino documentation for sensor-specific issues
- Contact Manus support for deployment assistance

## Next Steps

1. Complete hardware assembly and wiring
2. Upload Arduino firmware and test sensor detection
3. Install and configure the application
4. Test game flow end-to-end
5. Configure admin settings for your venue
6. Deploy to production kiosk

---

**Version**: 1.0.0  
**Last Updated**: November 2025  
**Author**: Manus AI
