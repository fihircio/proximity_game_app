# Proximity Sensor Game System - User Guide

## Website Overview

**Purpose**: A competitive hold-strength game where players grip a hanger and compete for prizes based on hold duration.

**Access**: Public access - anyone can play. Admin panel requires login.

**Technology Stack**: React 19 + TypeScript + Tailwind CSS (Frontend), Node.js + Express + tRPC (Backend), MySQL Database with automatic cloud sync capability.

**Deployment**: Auto-scaling infrastructure with global CDN for reliable performance.

## Using Your Website

### Starting a Game

Click the **"🎮 Start Playing Now"** button on the home page. You will see the game instructions explaining the objective: hold the hanger for as long as you can to win prizes.

### Playing the Game

1. **Grab Phase**: When ready, grab the hanger firmly. The proximity sensor will detect your hand.
2. **Hold Phase**: The timer automatically starts counting seconds and milliseconds in large, clear digits. Keep holding as long as possible.
3. **Release Phase**: When you release the hanger, the timer stops instantly and displays your final hold time.

### Entering Your Details

After releasing the hanger, you will see a form requesting your name, email address, and phone number. Fill in all fields and click **"Submit Score"** to record your result.

### Viewing Results

Your score appears on the **Leaderboard** showing the top 10 highest scores. Your entry will be highlighted to show your ranking. If you held for 30+ seconds, you win the **main prize**. If you held for 15-29 seconds, you win a **consolation prize**.

### Playing Again

Click **"Play Again"** to return to the game instructions and try once more. Your previous score remains on the leaderboard.

## Prize Structure

| Hold Time | Prize | Status |
|-----------|-------|--------|
| 30+ seconds | Main Prize | Automatic dispense |
| 15-29 seconds | Consolation Prize | Automatic dispense |
| Less than 15 seconds | No Prize | Better luck next time |

## Managing Your Website

### Admin Dashboard

If you are an administrator, click **"Admin Panel"** in the header after logging in. The admin dashboard provides three main sections.

#### Game Settings

Adjust the prize thresholds in seconds:
- **Main Prize Threshold**: Minimum hold time for the main prize (default: 30 seconds)
- **Consolation Prize Threshold**: Minimum hold time for consolation prize (default: 15 seconds)
- **Max Hold Time**: Maximum allowed hold duration (default: 300 seconds)

Click **"Save Settings"** to apply changes. New settings take effect immediately for future games.

#### Pending Cloud Sync

This section shows scores waiting to be synchronized to the cloud database. When internet is available, scores automatically sync. You can manually click **"Mark Synced"** to confirm a score has been sent, or click **"Refresh"** to check for new pending scores.

#### System Information

View your admin account details, email address, total pending scores, and database connection status. This helps verify the system is operating correctly.

## Key Features

### Real-Time Timer

The game displays hold time with millisecond precision in MM:SS.mmm format, providing accurate feedback during gameplay.

### Live Leaderboard

The leaderboard updates in real-time as new high scores are recorded. Your score is highlighted so you can easily find your ranking among the top 10 players.

### Offline Capability

The system stores game data locally and automatically syncs to the cloud when internet becomes available. No data is lost if the connection drops.

### Touch-Optimized Interface

All buttons and input fields are sized for easy interaction on a 49-inch touchscreen with large, readable fonts.

## Next Steps

Talk to Manus AI anytime to request changes or add features. Consider configuring your prize thresholds in the admin panel to match your venue's requirements. Start playing and challenge your friends to see who can hold the longest!
