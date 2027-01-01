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

      // Background grid
      ctx.strokeStyle = "rgba(34, 211, 238, 0.05)";
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Neon Path
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 8;
      ctx.shadowColor = "#22d3ee";
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.moveTo(50, 200);
      ctx.bezierCurveTo(200, 120, 400, 280, 750, 200);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Towers (crystal style)
      towers.forEach((t) => {
        drawCrystalTower(ctx, t.x, t.y, t.rarity);
      });

      // Enemies
      enemies.forEach((e) => {
        ctx.fillStyle = "#ef4444";
        ctx.shadowColor = "#ef4444";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(e.x, e.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [towers, enemies]);

  // Movement + Attack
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
      setEnemies((prev) =>
        prev
          .map((enemy) => {
            let hp = enemy.hp;
            towers.forEach((tower) => {
              const dist = Math.hypot(tower.x - enemy.x, tower.y - enemy.y);
              if (dist < 150) hp -= 15 + tower.rarity * 8;
            });
            return { ...enemy, hp: Math.max(0, hp) };
          })
          .filter((e) => e.hp > 0)
      );
    }, 500);
    return () => clearInterval(attack);
  }, [running, towers]);

  const placeTower = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvasRef.current.width / rect.width);
    const y = (e.clientY - rect.top) * (canvasRef.current.height / rect.height);
    setTowers((prev) => [...prev, { x, y, rarity: Math.floor(Math.random() * 6) }]);
  };

  const startWave = () => {
    setRunning(true);
    const count = 5 + wave * 2;
    setEnemies(
      Array.from({ length: count }, (_, i) => ({
        id: Date.now() + i,
        x: -30,
        y: 200,
        speed: 1.5 + wave * 0.1,
        hp: 40 + wave * 15,
      }))
    );
    setWave((w) => w + 1);
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-3xl p-5">
      <div className="flex justify-between mb-3 text-sm">
        <span>Wave {wave}</span>
        <span className={baseHp < 40 ? "text-red-400" : "text-cyan-400"}>Base HP: {baseHp}</span>
      </div>

      <canvas
        ref={canvasRef}
        width={800}
        height={420}
        onClick={placeTower}
        className="w-full rounded-2xl bg-slate-950 cursor-crosshair"
      />

      <button
        onClick={startWave}
        disabled={baseHp <= 0}
        className="mt-4 w-full py-3 bg-cyan-600 rounded-xl font-semibold disabled:opacity-50"
      >
        {baseHp <= 0 ? "Game Over" : `Start Wave ${wave}`}
      </button>
      <p className="text-xs text-slate-400 mt-2 text-center">Click para maglagay ng tower</p>
    </div>
  );
}

function drawCrystalTower(ctx, x, y, rarity) {
  const colors = ["#60a5fa", "#22d3ee", "#a78bfa", "#f472b6", "#fbbf24", "#34d399"];
  const color = colors[rarity % colors.length];

  ctx.save();
  ctx.translate(x, y);

  // Base
  ctx.fillStyle = "#1e293b";
  ctx.beginPath();
  ctx.ellipse(0, 12, 18, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crystal
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 15;
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(10, 4);
  ctx.lineTo(0, 10);
  ctx.lineTo(-10, 4);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}
