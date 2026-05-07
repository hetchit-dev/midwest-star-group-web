import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

const AddToHomeScreenContext = createContext(null);

const isIOS = () => /iphone|ipad|ipod/i.test(window.navigator.userAgent);

const isMobileDevice = () =>
  /android|iphone|ipad|ipod|mobile/i.test(window.navigator.userAgent);

const isInStandaloneMode = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  window.navigator.standalone === true;

export const AddToHomeScreenProvider = ({ children }) => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isIosDevice, setIsIosDevice] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    setIsStandalone(isInStandaloneMode());
    setIsIosDevice(isIOS());

    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return false;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    return outcome === "accepted";
  }, [deferredPrompt]);

  const canInstall = !!deferredPrompt;

  return (
    <AddToHomeScreenContext.Provider
      value={{
        canInstall,
        isIosDevice,
        isStandalone,
        isMobile: isMobileDevice(),
        promptInstall,
      }}
    >
      {children}
    </AddToHomeScreenContext.Provider>
  );
};

export const useAddToHomeScreen = () => {
  const ctx = useContext(AddToHomeScreenContext);
  if (!ctx) {
    throw new Error(
      "useAddToHomeScreen must be used within AddToHomeScreenProvider",
    );
  }
  return ctx;
};
