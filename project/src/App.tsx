import { useEffect, useState } from "react";
import { useSwitchChain, WagmiProvider } from "wagmi";
import { baseSepolia } from "wagmi/chains";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { config } from "./config/wagmi";
import { ThemeProvider } from "./context/ThemeContext";
import Navbar from "./components/Navbar";
import Landing from "./pages/Landing";
import Explore from "./pages/Explore";
import Create from "./pages/Create";
import Profile from "./pages/Profile";

type Page = "landing" | "explore" | "create" | "profile";

const queryClient = new QueryClient();

function AppContent() {
  const [currentPage, setCurrentPage] = useState<Page>("landing");
  const { switchChain } = useSwitchChain();

  const handleNavigate = (page: string) => {
    setCurrentPage(page as Page);
  };

  useEffect(() => {
    switchChain?.({ chainId: baseSepolia.id });
  }, [switchChain]);

  return (
    <div className="min-h-screen bg-black">
      <Navbar currentPage={currentPage} onNavigate={handleNavigate} />
      {currentPage === "landing" && <Landing onNavigate={handleNavigate} />}
      {currentPage === "explore" && <Explore />}
      {currentPage === "create" && <Create onNavigate={handleNavigate} />}
      {currentPage === "profile" && <Profile />}
    </div>
  );
}

function App() {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AppContent />
        </ThemeProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

export default App;
