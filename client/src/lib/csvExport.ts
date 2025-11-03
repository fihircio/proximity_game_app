/**
 * Utility functions for CSV export functionality
 */

/**
 * Convert data array to CSV string
 */
export function convertToCSV<T>(data: T[], headers: { key: keyof T; label: string }[]): string {
  if (data.length === 0) return '';

  // Create header row
  const headerRow = headers.map(h => h.label).join(',');

  // Create data rows
  const dataRows = data.map(item => 
    headers.map(h => {
      const value = item[h.key];
      // Handle null/undefined values
      if (value === null || value === undefined) return '';
      
      // Convert to string and escape commas and quotes
      const stringValue = String(value);
      if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue.replace(/"/g, '""')}"`;
      }
      return stringValue;
    }).join(',')
  );

  return [headerRow, ...dataRows].join('\n');
}

/**
 * Download CSV file
 */
export function downloadCSV(csvContent: string, filename: string) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

/**
 * Export leaderboard data to CSV
 */
export function exportLeaderboardToCSV(scores: any[]) {
  const headers = [
    { key: 'id', label: 'ID' },
    { key: 'playerName', label: 'Player Name' },
    { key: 'playerEmail', label: 'Email' },
    { key: 'playerPhone', label: 'Phone' },
    { key: 'holdTime', label: 'Hold Time (ms)' },
    { key: 'holdTimeFormatted', label: 'Hold Time (Formatted)' },
    { key: 'prizeStatus', label: 'Prize Status' },
    { key: 'prizeDispensed', label: 'Prize Dispensed' },
    { key: 'syncStatus', label: 'Sync Status' },
    { key: 'createdAt', label: 'Date Played' },
  ];

  // Format the data for export
  const formattedData = scores.map(score => ({
    ...score,
    holdTimeFormatted: formatHoldTime(score.holdTime),
    createdAt: new Date(score.createdAt).toLocaleString(),
  }));

  const csvContent = convertToCSV(formattedData, headers);
  const timestamp = new Date().toISOString().split('T')[0];
  downloadCSV(csvContent, `leaderboard_${timestamp}.csv`);
}

/**
 * Export user data to CSV
 */
export function exportUsersToCSV(users: any[]) {
  const headers = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role' },
    { key: 'loginMethod', label: 'Login Method' },
    { key: 'createdAt', label: 'Account Created' },
    { key: 'lastSignedIn', label: 'Last Sign In' },
  ];

  // Format the data for export
  const formattedData = users.map(user => ({
    ...user,
    createdAt: new Date(user.createdAt).toLocaleString(),
    lastSignedIn: new Date(user.lastSignedIn).toLocaleString(),
  }));

  const csvContent = convertToCSV(formattedData, headers);
  const timestamp = new Date().toISOString().split('T')[0];
  downloadCSV(csvContent, `users_${timestamp}.csv`);
}

/**
 * Format hold time in milliseconds to readable format
 */
function formatHoldTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const milliseconds = ms % 1000;
  
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(milliseconds).padStart(3, "0")}`;
}