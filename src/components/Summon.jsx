import { useWallet } from "@solana/wallet-adapter-react";
import { useState } from "react";

const rarityNames = ["Common", "Uncommon", "Rare", "Epic", "Legend", "Mythic", "Cosmos"];
const rarityColors = [
  "text-gray-400",
  "text-green-400",
  "text-blue-400",
  "text-purple-400",
  "text-yellow-400",
  "text-pink-400",
  "text-cyan-300"
];

export default function Summon() {
  const { publicKey } = useWallet();
  const [results, setResults] = useState([]);

  const summon = (amount) => {
    if (!publicKey) return alert("Connect Phantom first");

    const rolls = Array.from({ length: amount }, () => {
      const r = Math.floor(Math.random() * 10000);
      if (r < 20) return 6;
      if (r < 100) return 5;
      if (r < 400) return 4;
      if (r < 1000) return 3;
      if (r < 2500) return 2;
      if (r < 5000) return 1;
      return 0;
    });

    setResults(rolls);
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
      <h2 className="text-2xl font-bold mb-2">Summon Towers</h2>
      <p className="text-slate-400 mb-6 text-sm">100,000 tokens per summon</p>

      <button
        onClick={() => summon(1)}
        className="w-full py-4 mb-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl font-semibold"
      >
        Summon ×1
      </button>

      <button
        onClick={() => summon(10)}
        className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl font-semibold"
      >
        Summon ×10
      </button>

      {results.length > 0 && (
        <div className="mt-6 grid grid-cols-2 gap-2">
          {results.map((r, i) => (
            <div
              key={i}
              className={`text-center py-3 rounded-xl bg-black/40 ${rarityColors[r]} font-medium`}
            >
              {rarityNames[r]}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}