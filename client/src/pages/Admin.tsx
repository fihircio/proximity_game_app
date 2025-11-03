import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { exportLeaderboardToCSV, exportUsersToCSV } from "@/lib/csvExport";

export default function Admin() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  // Redirect if not authenticated or not admin
  useEffect(() => {
    if (!isAuthenticated || user?.role !== "admin") {
      setLocation("/");
    }
  }, [isAuthenticated, user, setLocation]);

  const [mainThreshold, setMainThreshold] = useState(30);
  const [consolationThreshold, setConsolationThreshold] = useState(15);
  const [maxHoldTime, setMaxHoldTime] = useState(300);

  const settingsQuery = trpc.game.getSettings.useQuery();
  const updateSettingsMutation = trpc.game.updateSettings.useMutation();
  const pendingScoresQuery = trpc.game.getPendingScores.useQuery();
  const markSyncedMutation = trpc.game.markScoreSynced.useMutation();
  const allScoresQuery = trpc.game.getAllScores.useQuery();
  const allUsersQuery = trpc.game.getAllUsers.useQuery();

  // Load settings
  useEffect(() => {
    if (settingsQuery.data) {
      setMainThreshold(settingsQuery.data.mainPrizeThreshold / 1000);
      setConsolationThreshold(settingsQuery.data.consolationPrizeThreshold / 1000);
      setMaxHoldTime(settingsQuery.data.maxHoldTime / 1000);
    }
  }, [settingsQuery.data]);

  const handleUpdateSettings = async () => {
    try {
      await updateSettingsMutation.mutateAsync({
        mainPrizeThreshold: mainThreshold * 1000,
        consolationPrizeThreshold: consolationThreshold * 1000,
        maxHoldTime: maxHoldTime * 1000,
      });
      alert("Settings updated successfully!");
      settingsQuery.refetch();
    } catch (error) {
      console.error("Failed to update settings:", error);
      alert("Failed to update settings");
    }
  };

  const handleMarkSynced = async (scoreId: number) => {
    try {
      await markSyncedMutation.mutateAsync({ scoreId });
      pendingScoresQuery.refetch();
    } catch (error) {
      console.error("Failed to mark score synced:", error);
    }
  };

  const handleExportLeaderboard = () => {
    if (allScoresQuery.data) {
      exportLeaderboardToCSV(allScoresQuery.data);
    }
  };

  const handleExportUsers = () => {
    if (allUsersQuery.data) {
      exportUsersToCSV(allUsersQuery.data);
    }
  };

  if (!isAuthenticated || user?.role !== "admin") {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h1 className="text-4xl font-bold text-gray-800">Admin Dashboard</h1>
          <Button
            onClick={() => setLocation("/")}
            variant="outline"
          >
            Back to Game
          </Button>
        </div>

        {/* Settings Card */}
        <Card className="p-8">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">Game Settings</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Main Prize Threshold (seconds)
              </label>
              <Input
                type="number"
                min="0"
                step="1"
                value={mainThreshold}
                onChange={(e) => setMainThreshold(Number(e.target.value))}
                className="text-lg py-6"
              />
              <p className="text-xs text-gray-500 mt-2">
                Hold time required for main prize
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Consolation Prize Threshold (seconds)
              </label>
              <Input
                type="number"
                min="0"
                step="1"
                value={consolationThreshold}
                onChange={(e) => setConsolationThreshold(Number(e.target.value))}
                className="text-lg py-6"
              />
              <p className="text-xs text-gray-500 mt-2">
                Hold time required for consolation prize
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Hold Time (seconds)
              </label>
              <Input
                type="number"
                min="0"
                step="1"
                value={maxHoldTime}
                onChange={(e) => setMaxHoldTime(Number(e.target.value))}
                className="text-lg py-6"
              />
              <p className="text-xs text-gray-500 mt-2">
                Maximum allowed hold time
              </p>
            </div>
          </div>

          <Button
            onClick={handleUpdateSettings}
            size="lg"
            className="text-lg py-6 px-12"
            disabled={updateSettingsMutation.isPending}
          >
            {updateSettingsMutation.isPending ? "Saving..." : "Save Settings"}
          </Button>
        </Card>

        {/* Pending Scores Card */}
        <Card className="p-8">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">Pending Cloud Sync</h2>

          <div className="space-y-3">
            {pendingScoresQuery.data && pendingScoresQuery.data.length === 0 ? (
              <p className="text-gray-600 py-8 text-center">
                All scores are synced! ✓
              </p>
            ) : (
              pendingScoresQuery.data?.map((score) => (
                <div
                  key={score.id}
                  className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg border border-yellow-200"
                >
                  <div>
                    <p className="font-semibold text-gray-800">
                      {score.playerName}
                    </p>
                    <p className="text-sm text-gray-600">
                      {score.playerEmail} • {score.playerPhone}
                    </p>
                    <p className="text-sm text-gray-600">
                      Hold Time: {(score.holdTime / 1000).toFixed(2)}s
                    </p>
                  </div>
                  <Button
                    onClick={() => handleMarkSynced(score.id)}
                    size="sm"
                    className="bg-green-500 hover:bg-green-600"
                    disabled={markSyncedMutation.isPending}
                  >
                    Mark Synced
                  </Button>
                </div>
              ))
            )}
          </div>

          <Button
            onClick={() => pendingScoresQuery.refetch()}
            variant="outline"
            size="sm"
            className="mt-4"
          >
            Refresh
          </Button>
        </Card>

        {/* Data Export Card */}
        <Card className="p-8">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">Data Export</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <p className="text-sm text-gray-600 mb-2">Total Scores</p>
              <p className="text-2xl font-bold text-gray-800">
                {allScoresQuery.data?.length || 0}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-600 mb-2">Total Users</p>
              <p className="text-2xl font-bold text-gray-800">
                {allUsersQuery.data?.length || 0}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
              onClick={handleExportLeaderboard}
              size="lg"
              className="text-lg py-6 px-12 bg-blue-500 hover:bg-blue-600"
              disabled={allScoresQuery.isLoading || !allScoresQuery.data?.length}
            >
              {allScoresQuery.isLoading ? "Loading..." : "Export Leaderboard (CSV)"}
            </Button>

            <Button
              onClick={handleExportUsers}
              size="lg"
              className="text-lg py-6 px-12 bg-green-500 hover:bg-green-600"
              disabled={allUsersQuery.isLoading || !allUsersQuery.data?.length}
            >
              {allUsersQuery.isLoading ? "Loading..." : "Export Users (CSV)"}
            </Button>
          </div>

          <p className="text-sm text-gray-500 mt-4">
            Export data includes all records with timestamps and can be opened in Excel or other spreadsheet applications.
          </p>
        </Card>

        {/* System Info Card */}
        <Card className="p-8">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">System Information</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-gray-600">Admin User</p>
              <p className="text-lg font-semibold text-gray-800">{user?.name}</p>
            </div>

            <div>
              <p className="text-sm text-gray-600">Email</p>
              <p className="text-lg font-semibold text-gray-800">{user?.email}</p>
            </div>

            <div>
              <p className="text-sm text-gray-600">Total Pending Scores</p>
              <p className="text-lg font-semibold text-gray-800">
                {pendingScoresQuery.data?.length || 0}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-600">Database Status</p>
              <p className="text-lg font-semibold text-green-600">Connected ✓</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
