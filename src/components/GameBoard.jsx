import { useEffect, useRef, useState } from "react";

export default function GameBoard() {
  const canvasRef = useRef(null);
  const [towers, setTowers] = useState([]);
  const [enemies, setEnemies] = useState([]);
  const [wave, setWave] = useState(1);
  const [baseHp, setBaseHp] = useState(100);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let frame;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 6;
      ctx.shadowColor = "#22d3ee";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(40, 200);
      ctx.lineTo(760, 200);
      ctx.stroke();
      ctx.shadowBlur = 0;
      towers.forEach((t) => {
        ctx.fillStyle = getColor(t.rarity);
        ctx.beginPath();
        ctx.arc(t.x, t.y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.stroke();
      });
      enemies.forEach((e) => {
        ctx.fillStyle = e.hp > 30 ? "#ef4444" : "#f97316";
        ctx.beginPath();
        ctx.arc(e.x, e.y, 9, 0, Math.PI * 2);
        ctx.fill();
      });
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [towers, enemies]);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setEnemies((prev) => {
        const updated = prev.map((e) => ({ ...e, x: e.x + e.speed }));
        const leaked = updated.filter((e) => e.x > 760);
        if (leaked.length) setBaseHp((hp) => Math.max(0, hp - leaked.length * 8));
        return updated.filter((e) => e.x <= 760 && e.hp > 0);
      });
    }, 40);
    return () => clearInterval(interval);
  }, [running]);

  useEffect(() => {
    if (!running || towers.length === 0) return;
    const attack = setInterval(() => {
      setEnemies((prev) => prev.map((enemy) => {
        let hp = enemy.hp;
        towers.forEach((tower) => {
          const dist = Math.hypot(tower.x - enemy.x, tower.y - enemy.y);
          if (dist < 140) hp -= 12 + tower.rarity * 6;
        });
        return { ...enemy, hp: Math.max(0, hp) };
      }).filter((e) => e.hp > 0));
    }, 600);
    return () => clearInterval(attack);
  }, [running, towers]);

  const placeTower = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvasRef.current.width / rect.width);
    const y = (e.clientY - rect.top) * (canvasRef.current.height / rect.height);
    setTowers((prev) => [...prev, { x, y, rarity: Math.floor(Math.random() * 5) }]);
  };

  const startWave = () => {
    setRunning(true);
    const count = 4 + wave * 2;
    setEnemies(Array.from({ length: count }, (_, i) => ({
      id: Date.now() + i, x: -20, y: 200,
      speed: 1.4 + wave * 0.12, hp: 35 + wave * 12,
    })));
    setWave((w) => w + 1);
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-3xl p-5">
      <div className="flex justify-between items-center mb-3 text-sm">
        <span>Wave {wave}</span>
        <span className={baseHp < 40 ? "text-red-400" : "text-cyan-400"}>Base HP: {baseHp}</span>
      </div>
      <canvas ref={canvasRef} width={800} height={400} onClick={placeTower}
        className="w-full rounded-2xl bg-slate-900 cursor-crosshair" />
      <button onClick={startWave} disabled={baseHp <= 0}
        className="mt-4 w-full py-3 bg-cyan-600 hover:bg-cyan-500 rounded-xl font-semibold disabled:opacity-50">
        {baseHp <= 0 ? "Game Over" : `Start Wave ${wave}`}
      </button>
      <p className="text-xs text-slate-400 mt-3 text-center">Click sa map para maglagay ng tower</p>
    </div>
  );
}
function getColor(rarity) {
  const colors = ["#94a3b8", "#4ade80", "#60a5fa", "#a78bfa", "#fbbf24", "#f472b6"];
  return colors[rarity] || colors[0];
}