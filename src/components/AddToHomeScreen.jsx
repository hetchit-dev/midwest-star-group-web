import { useState, useEffect, useCallback } from "react";
import { Download, Share, X, Plus } from "lucide-react";
import { useAddToHomeScreen } from "../context/AddToHomeScreenContext";

const AddToHomeScreen = () => {
  const { canInstall, isIosDevice, isStandalone, promptInstall } =
    useAddToHomeScreen();
  const [showBanner, setShowBanner] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (isStandalone) return;
    const wasDismissed = sessionStorage.getItem("ath-dismissed");
    if (wasDismissed) return;
    if (isIosDevice || canInstall) {
      setShowBanner(true);
    }
  }, [isStandalone, isIosDevice, canInstall]);

  const handleInstall = useCallback(async () => {
    const accepted = await promptInstall();
    if (accepted) setShowBanner(false);
  }, [promptInstall]);

  const handleDismiss = useCallback(() => {
    setShowBanner(false);
    setDismissed(true);
    sessionStorage.setItem("ath-dismissed", "true");
  }, []);

  const isMobile = /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent);

  if (!showBanner || dismissed || isStandalone || !isMobile) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[9999] p-4 animate-slide-up">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-3 p-4 pb-2">
          <img
            src="/midwest-star-group-logo-square.png"
            alt="Midwest Star Group"
            className="w-12 h-12 rounded-xl"
          />
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-base-content text-sm">
              Install Midwest Star Group
            </h3>
            <p className="text-xs text-base-content/60">
              Add to your home screen for quick access
            </p>
          </div>
          <button
            onClick={handleDismiss}
            className="btn btn-ghost btn-sm btn-circle"
            aria-label="Dismiss"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="px-4 pb-4">
          {isIosDevice ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3 bg-base-200 rounded-xl p-3">
                <div className="bg-primary/10 rounded-lg p-2">
                  <Share size={20} className="text-primary" />
                </div>
                <p className="text-sm text-base-content/80">
                  Tap the <strong>Share</strong> button in your browser toolbar
                </p>
              </div>
              <div className="flex items-center gap-3 bg-base-200 rounded-xl p-3">
                <div className="bg-primary/10 rounded-lg p-2">
                  <Plus size={20} className="text-primary" />
                </div>
                <p className="text-sm text-base-content/80">
                  Scroll down and tap <strong>Add to Home Screen</strong>
                </p>
              </div>
              <button
                onClick={handleDismiss}
                className="btn btn-primary btn-sm w-full"
              >
                Got it
              </button>
            </div>
          ) : (
            <div className="flex gap-2 pt-1">
              <button
                onClick={handleDismiss}
                className="btn btn-ghost btn-sm flex-1"
              >
                Not now
              </button>
              <button
                onClick={handleInstall}
                className="btn btn-primary btn-sm flex-1 gap-1"
              >
                <Download size={16} />
                Install
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AddToHomeScreen;
