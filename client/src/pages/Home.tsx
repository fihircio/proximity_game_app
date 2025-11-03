import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";

export default function Home() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            {APP_LOGO && <img src={APP_LOGO} alt="Logo" className="h-8 w-8" />}
            <h1 className="text-2xl font-bold text-gray-900">{APP_TITLE}</h1>
          </div>

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <span className="text-gray-700">
                  Welcome, <strong>{user?.name}</strong>
                </span>
                {user?.role === "admin" && (
                  <Button
                    onClick={() => setLocation("/admin")}
                    variant="outline"
                  >
                    Admin Panel
                  </Button>
                )}
                <Button
                  onClick={() => logout()}
                  variant="outline"
                >
                  Logout
                </Button>
              </>
            ) : (
              <Button
                onClick={() => window.location.href = getLoginUrl()}
              >
                Login
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-gray-900 mb-4">
            Hold Challenge Game
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Test your strength and compete for amazing prizes!
          </p>

          <Button
            onClick={() => setLocation("/game")}
            size="lg"
            className="text-2xl py-8 px-12 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
          >
            🎮 Start Playing Now
          </Button>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <Card className="p-8 text-center hover:shadow-lg transition-shadow">
            <div className="text-5xl mb-4">⏱️</div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Real-Time Timer
            </h3>
            <p className="text-gray-600">
              Precise millisecond tracking of your hold time
            </p>
          </Card>

          <Card className="p-8 text-center hover:shadow-lg transition-shadow">
            <div className="text-5xl mb-4">🏆</div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Leaderboard
            </h3>
            <p className="text-gray-600">
              Compete with others and see your ranking
            </p>
          </Card>

          <Card className="p-8 text-center hover:shadow-lg transition-shadow">
            <div className="text-5xl mb-4">🎁</div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Win Prizes
            </h3>
            <p className="text-gray-600">
              Hold for 30+ seconds to win the main prize!
            </p>
          </Card>
        </div>

        {/* How It Works */}
        <Card className="p-12 mb-12 bg-white">
          <h3 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            How It Works
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-blue-600">1</span>
              </div>
              <h4 className="font-bold text-gray-900 mb-2">Grab</h4>
              <p className="text-gray-600">
                Hold the hanger firmly
              </p>
            </div>

            <div className="text-center">
              <div className="bg-indigo-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-indigo-600">2</span>
              </div>
              <h4 className="font-bold text-gray-900 mb-2">Hold</h4>
              <p className="text-gray-600">
                Timer starts automatically
              </p>
            </div>

            <div className="text-center">
              <div className="bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-purple-600">3</span>
              </div>
              <h4 className="font-bold text-gray-900 mb-2">Release</h4>
              <p className="text-gray-600">
                Timer stops when you let go
              </p>
            </div>

            <div className="text-center">
              <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-green-600">4</span>
              </div>
              <h4 className="font-bold text-gray-900 mb-2">Win</h4>
              <p className="text-gray-600">
                Check leaderboard for prizes
              </p>
            </div>
          </div>
        </Card>

        {/* Prize Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card className="p-8 bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200">
            <div className="text-5xl mb-4">🎉</div>
            <h4 className="text-2xl font-bold text-gray-900 mb-2">
              Main Prize
            </h4>
            <p className="text-lg text-gray-700 mb-4">
              Hold for <strong>30 seconds or more</strong>
            </p>
            <p className="text-gray-600">
              Unlock the main prize by demonstrating exceptional strength and endurance!
            </p>
          </Card>

          <Card className="p-8 bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200">
            <div className="text-5xl mb-4">🎁</div>
            <h4 className="text-2xl font-bold text-gray-900 mb-2">
              Consolation Prize
            </h4>
            <p className="text-lg text-gray-700 mb-4">
              Hold for <strong>15-29 seconds</strong>
            </p>
            <p className="text-gray-600">
              Even if you don't reach the main prize, you can still win a consolation prize!
            </p>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16 py-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg text-white">
          <h3 className="text-3xl font-bold mb-4">
            Ready to Challenge Yourself?
          </h3>
          <p className="text-lg mb-8">
            Click the button below to start your game now!
          </p>
          <Button
            onClick={() => setLocation("/game")}
            size="lg"
            className="text-xl py-6 px-12 bg-white text-blue-600 hover:bg-gray-100"
          >
            Start Game Now
          </Button>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-16 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-400">
            © 2025 {APP_TITLE}. All rights reserved.
          </p>
          <p className="text-gray-500 text-sm mt-2">
            Powered by Manus AI
          </p>
        </div>
      </footer>
    </div>
  );
}
