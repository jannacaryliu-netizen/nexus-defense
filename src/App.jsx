import { ConnectionProvider, WalletProvider } from "@solana/wallet-adapter-react";
import { WalletModalProvider, WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { PhantomWalletAdapter } from "@solana/wallet-adapter-wallets";
import { clusterApiUrl } from "@solana/web3.js";
import { useMemo } from "react";
import Summon from "./components/Summon";
import GameBoard from "./components/GameBoard";
import "@solana/wallet-adapter-react-ui/styles.css";

export default function App() {
  const endpoint = useMemo(() => clusterApiUrl("mainnet-beta"), []);
  const wallets = useMemo(() => [new PhantomWalletAdapter()], []);
  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <div className="min-h-screen bg-slate-950 text-white">
            <header className="flex justify-between items-center p-4 border-b border-white/10">
              <h1 className="text-xl font-bold">NEXUS DEFENSE</h1>
              <WalletMultiButton />
            </header>
            <div className="grid lg:grid-cols-2 gap-6 p-6 max-w-7xl mx-auto">
              <Summon />
              <GameBoard />
            </div>
          </div>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}