import { useState, useEffect, useRef, useCallback } from 'react';

// ==================== TYPES ====================
type GameState = 'intro' | 'selection' | 'collision' | 'engine';
type EngineConfig = {
  cylinders: number;
  valves: number;
  name: string;
  hp: number;
  torque: number;
  rpm_max: number;
  displacement: string;
  compression: string;
  fuel: string;
  weight: string;
  config: string;
  aspiration: string;
  redline: number;
  idle_rpm: number;
};

// ==================== ENGINE DATA ====================
const ENGINES: Record<string, EngineConfig> = {
  '4C16V': {
    cylinders: 4, valves: 16, name: '4C16V',
    hp: 120, torque: 155, rpm_max: 6500, displacement: '1.6L',
    compression: '10.5:1', fuel: 'Benzin', weight: '95 kg',
    config: 'Sıralı', aspiration: 'Atmosferik', redline: 6500, idle_rpm: 800,
  },
  '8C16V': {
    cylinders: 8, valves: 16, name: '8C16V',
    hp: 280, torque: 350, rpm_max: 7000, displacement: '4.0L',
    compression: '9.5:1', fuel: 'Benzin', weight: '195 kg',
    config: 'V8', aspiration: 'Atmosferik', redline: 7000, idle_rpm: 700,
  },
  '4C24V': {
    cylinders: 4, valves: 24, name: '4C24V',
    hp: 180, torque: 200, rpm_max: 7500, displacement: '2.0L',
    compression: '11.0:1', fuel: 'Benzin', weight: '110 kg',
    config: 'Sıralı', aspiration: 'Turbo', redline: 7500, idle_rpm: 850,
  },
  '8C24V': {
    cylinders: 8, valves: 24, name: '8C24V',
    hp: 350, torque: 420, rpm_max: 7200, displacement: '4.8L',
    compression: '10.0:1', fuel: 'Benzin', weight: '220 kg',
    config: 'V8', aspiration: 'Supercharger', redline: 7200, idle_rpm: 750,
  },
};

// ==================== PIXEL WRENCH (SVG) ====================
function PixelWrench({ className = '', style = {}, flip = false }: { className?: string; style?: React.CSSProperties; flip?: boolean }) {
  return (
    <svg
      className={className}
      style={{ ...style, transform: flip ? 'scaleX(-1)' : style.transform }}
      width="140"
      height="44"
      viewBox="0 0 140 44"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* === WRENCH HEAD (LEFT) === */}
      {/* Top jaw */}
      <rect x="0" y="6" width="6" height="6" fill="#666" />
      <rect x="6" y="2" width="6" height="6" fill="#777" />
      <rect x="12" y="0" width="6" height="6" fill="#888" />
      <rect x="18" y="2" width="6" height="6" fill="#999" />
      <rect x="24" y="4" width="6" height="6" fill="#aaa" />
      {/* Bottom jaw */}
      <rect x="0" y="32" width="6" height="6" fill="#666" />
      <rect x="6" y="36" width="6" height="6" fill="#777" />
      <rect x="12" y="38" width="6" height="6" fill="#888" />
      <rect x="18" y="36" width="6" height="6" fill="#999" />
      <rect x="24" y="34" width="6" height="6" fill="#aaa" />
      {/* Head body */}
      <rect x="6" y="8" width="24" height="6" fill="#888" />
      <rect x="6" y="14" width="24" height="6" fill="#999" />
      <rect x="6" y="20" width="24" height="4" fill="#aaa" />
      <rect x="6" y="24" width="24" height="6" fill="#999" />
      <rect x="6" y="30" width="24" height="6" fill="#888" />
      {/* 3D highlight on head */}
      <rect x="8" y="8" width="20" height="3" fill="rgba(255,255,255,0.25)" />
      <rect x="8" y="33" width="20" height="3" fill="rgba(0,0,0,0.3)" />

      {/* === SHAFT === */}
      <rect x="30" y="14" width="80" height="6" fill="#aaa" />
      <rect x="30" y="20" width="80" height="4" fill="#bbb" />
      <rect x="30" y="24" width="80" height="6" fill="#999" />
      {/* 3D shaft highlights */}
      <rect x="30" y="14" width="80" height="2" fill="rgba(255,255,255,0.3)" />
      <rect x="30" y="28" width="80" height="2" fill="rgba(0,0,0,0.25)" />
      {/* Grip texture */}
      {[40, 50, 60, 70, 80, 90, 100].map(x => (
        <rect key={x} x={x} y="16" width="2" height="12" fill="rgba(0,0,0,0.15)" />
      ))}

      {/* === WRENCH END (RIGHT) === */}
      <rect x="110" y="10" width="6" height="24" fill="#999" />
      <rect x="116" y="6" width="6" height="32" fill="#aaa" />
      <rect x="122" y="4" width="6" height="36" fill="#999" />
      <rect x="128" y="6" width="6" height="32" fill="#888" />
      <rect x="134" y="10" width="6" height="24" fill="#777" />
      {/* End 3D */}
      <rect x="116" y="6" width="18" height="3" fill="rgba(255,255,255,0.2)" />
      <rect x="116" y="35" width="18" height="3" fill="rgba(0,0,0,0.25)" />
    </svg>
  );
}

// ==================== RAIN EFFECT ====================
function Rain() {
  const drops = Array.from({ length: 80 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 3,
    duration: 0.4 + Math.random() * 0.8,
    opacity: 0.2 + Math.random() * 0.5,
    height: 6 + Math.random() * 10,
  }));

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-10">
      {drops.map(drop => (
        <div
          key={drop.id}
          className="raindrop"
          style={{
            left: `${drop.left}%`,
            animationDelay: `${drop.delay}s`,
            animationDuration: `${drop.duration}s`,
            opacity: drop.opacity,
            height: drop.height,
          }}
        />
      ))}
    </div>
  );
}

// ==================== SPARK PARTICLES ====================
function SparkExplosion({ x, y, count = 20 }: { x: number; y: number; count?: number }) {
  const particles = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const dist = 30 + Math.random() * 80;
    const colors = ['#ffaa00', '#ff6600', '#ffff00', '#ff4400', '#ffffff'];
    return {
      id: i,
      tx: Math.cos(angle) * dist,
      ty: Math.sin(angle) * dist,
      size: 2 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: Math.random() * 0.15,
    };
  });

  return (
    <div className="absolute pointer-events-none" style={{ left: x, top: y, zIndex: 100 }}>
      {particles.map(p => (
        <div
          key={p.id}
          style={{
            position: 'absolute',
            width: p.size,
            height: p.size,
            background: p.color,
            boxShadow: `0 0 ${p.size * 2}px ${p.color}`,
            animation: `spark 0.6s ${p.delay}s ease-out forwards`,
            transform: `translate(${p.tx}px, ${p.ty}px)`,
            imageRendering: 'pixelated',
          }}
        />
      ))}
    </div>
  );
}

// ==================== FRICTION LINES ====================
function FrictionLines({ x, y, active }: { x: number; y: number; active: boolean }) {
  if (!active) return null;
  const lines = Array.from({ length: 8 }, (_, i) => ({
    id: i,
    angle: (i * 45) * Math.PI / 180,
    length: 15 + Math.random() * 25,
  }));

  return (
    <div className="absolute pointer-events-none" style={{ left: x, top: y, zIndex: 99 }}>
      {lines.map(l => (
        <div
          key={l.id}
          style={{
            position: 'absolute',
            width: l.length,
            height: 2,
            background: 'linear-gradient(90deg, #ffaa00, transparent)',
            transform: `rotate(${l.angle}rad)`,
            transformOrigin: '0 50%',
            animation: 'spark 0.4s ease-out forwards',
            opacity: 0.8,
          }}
        />
      ))}
    </div>
  );
}

// ==================== INTRO SCREEN ====================
function IntroScreen({ onComplete }: { onComplete: () => void }) {
  const [wrenchX, setWrenchX] = useState(-200);
  const [phase, setPhase] = useState<'moving' | 'settled' | 'ready'>('moving');
  const [showTap, setShowTap] = useState(false);
  const [tapPulse, setTapPulse] = useState(false);
  const animRef = useRef<number>(0);
  const startTime = useRef(Date.now());

  useEffect(() => {
    if (phase !== 'moving') return;
    
    const centerX = typeof window !== 'undefined' ? window.innerWidth / 2 - 70 : 300;
    const speed = 4;
    let direction = 1;
    let x = -200;

    const animate = () => {
      const elapsed = Date.now() - startTime.current;
      
      // Bounce back and forth for 3 seconds
      if (elapsed < 3000) {
        x += speed * direction;
        // Bounce boundaries
        if (x > centerX + 100) direction = -1;
        if (x < centerX - 100) direction = 1;
        setWrenchX(x);
        animRef.current = requestAnimationFrame(animate);
      } else {
        // Settle to center
        setWrenchX(centerX);
        setPhase('settled');
        
        setTimeout(() => {
          setPhase('ready');
          setShowTap(true);
          setTapPulse(true);
        }, 500);
      }
    };

    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [phase]);

  // Tap pulse animation
  useEffect(() => {
    if (!tapPulse) return;
    const interval = setInterval(() => {
      setTapPulse(p => !p);
    }, 600);
    return () => clearInterval(interval);
  }, [tapPulse]);

  const handleTap = () => {
    if (showTap) {
      onComplete();
    }
  };

  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center cursor-pointer"
      style={{ background: 'linear-gradient(180deg, #0d0d0d 0%, #1a1a2e 50%, #0d0d0d 100%)' }}
      onClick={handleTap}
      onTouchStart={handleTap}
    >
      <div className="scanline" />
      <div className="crt-effect" />

      {/* Pixel grid background */}
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }} />

      {/* Title */}
      <div className="absolute top-6 md:top-10 left-0 right-0 text-center z-20">
        <h1 className="pixel-text text-xl md:text-4xl text-cyan-400" style={{ animation: 'flicker 3s infinite' }}>
          ⚙️ MOTOR SİMÜLATÖRÜ ⚙️
        </h1>
        <div className="mt-2 pixel-text text-xs text-gray-500">
          [ PIXEL ENGINE SIMULATOR ]
        </div>
      </div>

      {/* Animated Wrench */}
      <div
        style={{
          position: 'absolute',
          left: wrenchX,
          top: '50%',
          transform: 'translateY(-50%)',
          filter: `drop-shadow(4px 4px 0px rgba(0,0,0,0.9)) drop-shadow(0 0 ${phase === 'ready' ? '15px' : '5px'} rgba(100,200,255,0.3))`,
          transition: phase === 'settled' ? 'filter 0.5s' : 'none',
        }}
      >
        <PixelWrench />
      </div>

      {/* Tap instruction */}
      {showTap && (
        <div className="absolute bottom-16 md:bottom-24 left-0 right-0 text-center z-20">
          <div
            className="pixel-text text-lg md:text-2xl text-yellow-400"
            style={{
              textShadow: '0 0 10px rgba(255,200,0,0.5)',
              opacity: tapPulse ? 1 : 0.5,
              transition: 'opacity 0.3s',
            }}
          >
            👆 EKRANA DOKUN 👆
          </div>
          <p className="pixel-text text-xs text-gray-500 mt-3">
            [ TAP TO START ]
          </p>
        </div>
      )}

      {/* Decorative corners */}
      <div className="absolute top-4 left-4 w-8 h-8 border-l-2 border-t-2 border-cyan-800" />
      <div className="absolute top-4 right-4 w-8 h-8 border-r-2 border-t-2 border-cyan-800" />
      <div className="absolute bottom-4 left-4 w-8 h-8 border-l-2 border-b-2 border-cyan-800" />
      <div className="absolute bottom-4 right-4 w-8 h-8 border-r-2 border-b-2 border-cyan-800" />

      {/* Version */}
      <div className="absolute bottom-2 left-0 right-0 text-center">
        <span className="pixel-text text-xs text-gray-700">v1.0.0 | Orxan.rpm</span>
      </div>
    </div>
  );
}

// ==================== SELECTION SCREEN ====================
function SelectionScreen({ onSelect }: { onSelect: (engine: string) => void }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const handleSelect = (key: string) => {
    setSelected(key);
    setTimeout(() => onSelect(key), 400);
  };

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 40%, #24243e 70%, #0f0c29 100%)' }}>
      <Rain />
      <div className="scanline" />
      <div className="crt-effect" />

      {/* Pixel grid */}
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
        backgroundSize: '16px 16px',
      }} />

      {/* Title */}
      <div className="text-center mb-6 md:mb-10 z-20">
        <h2 className="pixel-text text-2xl md:text-4xl text-white mb-3" style={{ textShadow: '3px 3px 0 #000, 0 0 20px rgba(100,200,255,0.3)' }}>
          🔧 MOTOR SEÇİMİ 🔧
        </h2>
        <p className="pixel-text text-xs md:text-sm text-gray-300">
          C = Silindir Sayısı &nbsp;|&nbsp; V = Valf Sayısı
        </p>
      </div>

      {/* Engine Options Grid */}
      <div className="grid grid-cols-2 gap-3 md:gap-6 z-20 px-4 max-w-lg">
        {Object.entries(ENGINES).map(([key, engine]) => (
          <button
            key={key}
            className={`pixel-btn p-3 md:p-5 text-white min-w-[130px] md:min-w-[170px] relative overflow-hidden ${
              selected === key ? 'ring-2 ring-cyan-400' : ''
            }`}
            style={{
              background: selected === key
                ? 'linear-gradient(180deg, #1a4a4a 0%, #0a2a2a 100%)'
                : hovered === key
                ? 'linear-gradient(180deg, #3a3a5a 0%, #1a1a3a 100%)'
                : 'linear-gradient(180deg, #2a2a3a 0%, #1a1a2a 100%)',
              transform: hovered === key ? 'scale(1.05) translateY(-2px)' : 'scale(1)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={() => setHovered(key)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => handleSelect(key)}
          >
            {/* Engine icon */}
            <div className="text-2xl md:text-3xl mb-1">
              {engine.cylinders === 4 ? '🔲' : '🔳'}
            </div>
            {/* Name */}
            <div className="pixel-text text-lg md:text-2xl text-cyan-400 mb-1">{key}</div>
            {/* Specs */}
            <div className="pixel-text text-xs text-gray-400">{engine.cylinders} Silindir • {engine.valves} Valf</div>
            <div className="pixel-text text-xs text-yellow-400 mt-1">{engine.hp} HP • {engine.torque} Nm</div>
            <div className="pixel-text text-xs text-gray-500 mt-1">{engine.displacement} {engine.aspiration}</div>
            
            {/* Hover glow */}
            {hovered === key && (
              <div className="absolute inset-0 border-2 border-cyan-400 opacity-30" style={{ animation: 'pulse-glow 1s infinite' }} />
            )}
          </button>
        ))}
      </div>

      {/* Bottom info */}
      <div className="absolute bottom-6 text-center z-20">
        <p className="pixel-text text-xs text-gray-500">⚡ Bir motor seçin ⚡</p>
      </div>

      {/* Decorative corners */}
      <div className="absolute top-4 left-4 w-6 h-6 border-l-2 border-t-2 border-purple-600" />
      <div className="absolute top-4 right-4 w-6 h-6 border-r-2 border-t-2 border-purple-600" />
      <div className="absolute bottom-4 left-4 w-6 h-6 border-l-2 border-b-2 border-purple-600" />
      <div className="absolute bottom-4 right-4 w-6 h-6 border-r-2 border-b-2 border-purple-600" />
    </div>
  );
}

// ==================== COLLISION SCREEN ====================
function CollisionScreen({ onComplete }: { onComplete: () => void }) {
  const [phase, setPhase] = useState<'approaching' | 'impact' | 'xfade' | 'done'>('approaching');
  const [leftX, setLeftX] = useState(-200);
  const [rightX, setRightX] = useState(typeof window !== 'undefined' ? window.innerWidth + 200 : 1200);
  const [showSparks, setShowSparks] = useState(false);
  const [showFriction, setShowFriction] = useState(false);
  const [screenShake, setScreenShake] = useState(false);
  const [flashOpacity, setFlashOpacity] = useState(0);
  const completedRef = useRef(false);

  useEffect(() => {
    const centerX = typeof window !== 'undefined' ? window.innerWidth / 2 - 70 : 300;
    let left = -200;
    let right = typeof window !== 'undefined' ? window.innerWidth + 200 : 1200;
    const speed = 14;

    const animate = () => {
      left += speed;
      right -= speed;

      if (left >= centerX - 10 && right <= centerX + 210) {
        // IMPACT!
        setLeftX(centerX - 10);
        setRightX(centerX + 10);
        setPhase('impact');
        setShowSparks(true);
        setShowFriction(true);
        setScreenShake(true);
        setFlashOpacity(0.7);

        // Flash fade
        setTimeout(() => setFlashOpacity(0), 200);
        setTimeout(() => setScreenShake(false), 600);
        
        // Transition to X formation
        setTimeout(() => {
          setPhase('xfade');
          setShowSparks(false);
          setShowFriction(false);
        }, 1200);

        // Complete
        setTimeout(() => {
          setPhase('done');
          if (!completedRef.current) {
            completedRef.current = true;
            setTimeout(onComplete, 600);
          }
        }, 2200);
        return;
      }

      setLeftX(left);
      setRightX(right);
      requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }, [onComplete]);

  const getWrenchRotation = () => {
    if (phase === 'approaching') return { left: '0deg', right: '0deg' };
    if (phase === 'impact') return { left: '0deg', right: '0deg' };
    return { left: '40deg', right: '-40deg' }; // X formation
  };

  const rotation = getWrenchRotation();

  return (
    <div
      className="fixed inset-0 bg-black flex items-center justify-center overflow-hidden"
      style={{
        animation: screenShake ? 'shake 0.08s infinite' : 'none',
      }}
    >
      <div className="scanline" />
      <div className="crt-effect" />

      {/* Flash effect */}
      {flashOpacity > 0 && (
        <div
          className="fixed inset-0 bg-white z-50 pointer-events-none"
          style={{ opacity: flashOpacity, transition: 'opacity 0.2s' }}
        />
      )}

      {/* Left wrench */}
      <div
        className="absolute z-30"
        style={{
          left: leftX,
          top: '50%',
          transform: `translateY(-50%) rotate(${rotation.left})`,
          transition: (phase === 'xfade' || phase === 'done') ? 'transform 0.5s ease-out' : 'none',
          filter: 'drop-shadow(4px 4px 0px rgba(0,0,0,0.9)) drop-shadow(0 0 8px rgba(255,170,0,0.3))',
        }}
      >
        <PixelWrench />
      </div>

      {/* Right wrench */}
      <div
        className="absolute z-30"
        style={{
          left: rightX,
          top: '50%',
          transform: `translateY(-50%) rotate(${rotation.right})`,
          transition: (phase === 'xfade' || phase === 'done') ? 'transform 0.5s ease-out' : 'none',
          filter: 'drop-shadow(4px 4px 0px rgba(0,0,0,0.9)) drop-shadow(0 0 8px rgba(255,170,0,0.3))',
        }}
      >
        <PixelWrench flip />
      </div>

      {/* Sparks at collision point */}
      {showSparks && (
        <>
          <SparkExplosion x={typeof window !== 'undefined' ? window.innerWidth / 2 : 400} y={typeof window !== 'undefined' ? window.innerHeight / 2 : 300} count={25} />
          <SparkExplosion x={(typeof window !== 'undefined' ? window.innerWidth / 2 : 400) - 30} y={(typeof window !== 'undefined' ? window.innerHeight / 2 : 300) - 20} count={15} />
          <SparkExplosion x={(typeof window !== 'undefined' ? window.innerWidth / 2 : 400) + 30} y={(typeof window !== 'undefined' ? window.innerHeight / 2 : 300) + 20} count={15} />
        </>
      )}

      {/* Friction lines */}
      <FrictionLines
        x={typeof window !== 'undefined' ? window.innerWidth / 2 : 400}
        y={typeof window !== 'undefined' ? window.innerHeight / 2 : 300}
        active={showFriction}
      />

      {/* X mark overlay */}
      {(phase === 'xfade' || phase === 'done') && (
        <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
          <span
            className="pixel-text text-7xl md:text-9xl font-bold"
            style={{
              color: '#ff3333',
              textShadow: '0 0 30px #ff0000, 0 0 60px #ff0000, 4px 4px 0 #000',
              animation: 'flicker 0.5s infinite',
            }}
          >
            ✕
          </span>
        </div>
      )}

      {/* Loading text */}
      {phase === 'done' && (
        <div className="absolute bottom-16 left-0 right-0 text-center z-40">
          <p className="pixel-text text-sm text-gray-400" style={{ animation: 'flicker 0.3s infinite' }}>
            MOTOR YÜKLENIYOR...
          </p>
        </div>
      )}
    </div>
  );
}

// ==================== ENGINE DASHBOARD ====================
function EngineScreen({ engineKey }: { engineKey: string }) {
  const engine = ENGINES[engineKey];
  const [rpm, setRpm] = useState(engine.idle_rpm);
  const [gear, setGear] = useState(0);
  const [isGasPressed, setIsGasPressed] = useState(false);
  const [speed, setSpeed] = useState(0);
  const [temp, setTemp] = useState(60);
  const [fuel, setFuel] = useState(100);
  const [cylinderFires, setCylinderFires] = useState<boolean[]>(new Array(engine.cylinders).fill(false));
  const gasInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const frameRef = useRef<number>(0);

  const gearRatios: Record<number, number> = {
    0: 0, 1: 3.5, 2: 2.5, 3: 1.8, 4: 1.3, 5: 1.0, 6: 0.8,
  };
  const maxGears = 6;

  // Gas pedal handlers
  const startGas = useCallback(() => {
    setIsGasPressed(true);
    if (gasInterval.current) clearInterval(gasInterval.current);
    gasInterval.current = setInterval(() => {
      setRpm(prev => Math.min(prev + 120, engine.rpm_max));
    }, 40);
  }, [engine.rpm_max]);

  const stopGas = useCallback(() => {
    setIsGasPressed(false);
    if (gasInterval.current) {
      clearInterval(gasInterval.current);
      gasInterval.current = null;
    }
    const dropInterval = setInterval(() => {
      setRpm(prev => {
        if (prev <= engine.idle_rpm) {
          clearInterval(dropInterval);
          return engine.idle_rpm;
        }
        return prev - 80;
      });
    }, 40);
  }, [engine.idle_rpm]);

  // Speed calculation
  useEffect(() => {
    const interval = setInterval(() => {
      setSpeed(prev => {
        const targetSpeed = gear === 0 ? 0 : (rpm / engine.rpm_max) * 220 * (gearRatios[gear] || 0);
        const diff = targetSpeed - prev;
        if (Math.abs(diff) < 0.5) return targetSpeed;
        return prev + diff * 0.08;
      });
    }, 50);
    return () => clearInterval(interval);
  }, [rpm, gear, engine.rpm_max]);

  // Temperature
  useEffect(() => {
    const interval = setInterval(() => {
      setTemp(prev => {
        const target = 65 + (rpm / engine.rpm_max) * 40;
        return prev + (target - prev) * 0.01;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [rpm, engine.rpm_max]);

  // Fuel consumption
  useEffect(() => {
    const interval = setInterval(() => {
      setFuel(prev => {
        const consumption = isGasPressed ? 0.05 * (rpm / engine.rpm_max) : 0.005;
        return Math.max(0, prev - consumption);
      });
    }, 100);
    return () => clearInterval(interval);
  }, [rpm, isGasPressed]);

  // Cylinder firing animation
  useEffect(() => {
    const interval = setInterval(() => {
      if (isGasPressed && rpm > 1000) {
        setCylinderFires(
          Array.from({ length: engine.cylinders }, () => Math.random() > 0.35)
        );
      } else {
        setCylinderFires(
          Array.from({ length: engine.cylinders }, () => Math.random() > 0.85)
        );
      }
    }, 80);
    return () => clearInterval(interval);
  }, [isGasPressed, rpm, engine.cylinders]);

  // RPM frame animation
  useEffect(() => {
    const animate = () => {
      frameRef.current = requestAnimationFrame(animate);
    };
    frameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameRef.current);
  }, []);

  const shiftUp = () => { if (gear < maxGears) setGear(g => g + 1); };
  const shiftDown = () => { if (gear > 0) setGear(g => g - 1); };

  useEffect(() => {
    return () => {
      if (gasInterval.current) clearInterval(gasInterval.current);
    };
  }, []);

  const rpmPct = (rpm / engine.rpm_max) * 100;
  const rpmColor = rpmPct > 85 ? '#ff0000' : rpmPct > 60 ? '#ffaa00' : '#00ff88';
  const tempColor = temp > 95 ? '#ff4444' : temp > 80 ? '#ffaa00' : '#00ff88';

  return (
    <div
      className={`fixed inset-0 overflow-auto ${isGasPressed && rpm > 3000 ? 'engine-running' : ''}`}
      style={{ background: 'linear-gradient(180deg, #0a0a1a 0%, #1a1a2e 50%, #0a0a1a 100%)' }}
    >
      <div className="scanline" />
      <div className="crt-effect" />

      {/* Pixel grid bg */}
      <div className="absolute inset-0 opacity-3" style={{
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
        backgroundSize: '12px 12px',
      }} />

      {/* Header */}
      <div className="relative z-10 text-center pt-3 pb-2 border-b border-gray-800">
        <h2 className="pixel-text text-xl md:text-3xl text-cyan-400" style={{ textShadow: '0 0 10px rgba(0,200,255,0.5)' }}>
          🔧 {engine.name} MOTOR 🔧
        </h2>
        <p className="pixel-text text-xs text-gray-400 mt-1">
          {engine.displacement} | {engine.config} | {engine.compression} | {engine.aspiration}
        </p>
      </div>

      {/* Dashboard Content */}
      <div className="relative z-10 px-3 py-3 space-y-3 max-w-2xl mx-auto">
        
        {/* Engine Specs Panel */}
        <div className="pixel-border p-3" style={{ background: 'rgba(20,20,40,0.9)' }}>
          <h3 className="pixel-text text-xs text-yellow-400 mb-2">📋 MOTOR SPECS</h3>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
            {[
              { label: 'Güç', value: `${engine.hp} HP`, color: 'text-green-400' },
              { label: 'Tork', value: `${engine.torque} Nm`, color: 'text-green-400' },
              { label: 'Silindir', value: `${engine.cylinders}`, color: 'text-cyan-400' },
              { label: 'Valf', value: `${engine.valves}`, color: 'text-cyan-400' },
              { label: 'Ağırlık', value: engine.weight, color: 'text-gray-300' },
              { label: 'Yakıt', value: engine.fuel, color: 'text-orange-400' },
            ].map((spec, i) => (
              <div key={i} className="text-center p-1">
                <div className="pixel-text text-xs text-gray-500">{spec.label}</div>
                <div className={`pixel-text text-sm md:text-base ${spec.color}`}>{spec.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* RPM Gauge */}
        <div className="pixel-border p-3" style={{ background: 'rgba(20,20,40,0.9)' }}>
          <div className="flex justify-between items-center mb-1">
            <h3 className="pixel-text text-xs text-yellow-400">🔄 DEVİR</h3>
            <span className="pixel-text text-lg text-white" style={{ textShadow: `0 0 8px ${rpmColor}` }}>
              {Math.round(rpm)} RPM
            </span>
          </div>
          <div className="relative h-6 bg-gray-900 border-2 border-gray-700 overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 transition-all duration-75"
              style={{
                width: `${rpmPct}%`,
                background: `linear-gradient(90deg, #00ff88, ${rpmColor})`,
                boxShadow: `0 0 10px ${rpmColor}, inset 0 -2px 4px rgba(0,0,0,0.3)`,
              }}
            />
            {/* Red zone */}
            <div className="absolute inset-y-0 right-0 w-[15%] bg-red-900/30 border-l-2 border-red-500" />
            {/* Tick marks */}
            {[...Array(10)].map((_, i) => (
              <div key={i} className="absolute top-0 bottom-0 w-px bg-gray-600/50" style={{ left: `${(i + 1) * 10}%` }} />
            ))}
          </div>
          <div className="flex justify-between mt-1">
            <span className="pixel-text text-xs text-gray-500">0</span>
            <span className="pixel-text text-xs text-red-400">{engine.redline} 🔴</span>
          </div>
        </div>

        {/* Speed + Temp + Fuel Row */}
        <div className="grid grid-cols-3 gap-2">
          <div className="pixel-border p-2" style={{ background: 'rgba(20,20,40,0.9)' }}>
            <div className="pixel-text text-xs text-yellow-400">🏎️ HIZ</div>
            <div className="pixel-text text-xl text-white mt-1">
              {Math.round(speed)}
              <span className="text-xs text-gray-400 ml-1">km/h</span>
            </div>
          </div>
          <div className="pixel-border p-2" style={{ background: 'rgba(20,20,40,0.9)' }}>
            <div className="pixel-text text-xs text-yellow-400">🌡️ ISI</div>
            <div className="pixel-text text-xl mt-1" style={{ color: tempColor }}>
              {Math.round(temp)}°C
            </div>
          </div>
          <div className="pixel-border p-2" style={{ background: 'rgba(20,20,40,0.9)' }}>
            <div className="pixel-text text-xs text-yellow-400">⛽ YAKIT</div>
            <div className="pixel-text text-xl mt-1" style={{ color: fuel < 20 ? '#ff4444' : '#00ff88' }}>
              {Math.round(fuel)}%
            </div>
          </div>
        </div>

        {/* Gear Panel */}
        <div className="pixel-border p-3" style={{ background: 'rgba(20,20,40,0.9)' }}>
          <h3 className="pixel-text text-xs text-yellow-400 mb-2">⚙️ VİTES KUTUSU</h3>
          <div className="flex items-center justify-center gap-4">
            <button
              className="pixel-btn bg-gradient-to-b from-red-700 to-red-900 text-white px-4 py-3 pixel-text text-xl"
              onPointerDown={shiftDown}
            >
              ▼
            </button>
            <div
              className="pixel-text text-5xl md:text-6xl text-white min-w-[70px] text-center"
              style={{
                textShadow: '0 0 15px cyan, 0 0 30px cyan',
                animation: gear !== 0 && isGasPressed ? 'flicker 0.5s infinite' : 'none',
              }}
            >
              {gear === 0 ? 'N' : gear}
            </div>
            <button
              className="pixel-btn bg-gradient-to-b from-green-700 to-green-900 text-white px-4 py-3 pixel-text text-xl"
              onPointerDown={shiftUp}
            >
              ▲
            </button>
          </div>
          {/* Gear indicators */}
          <div className="flex justify-center gap-1 md:gap-2 mt-3">
            {['N', '1', '2', '3', '4', '5', '6'].map((g, i) => {
              const isActive = (i === 0 && gear === 0) || (i === gear);
              return (
                <div
                  key={i}
                  className="w-7 h-7 md:w-8 md:h-8 flex items-center justify-center pixel-text text-xs border-2 transition-all"
                  style={{
                    borderColor: isActive ? '#00ffff' : '#333',
                    color: isActive ? '#00ffff' : '#555',
                    background: isActive ? 'rgba(0,255,255,0.15)' : 'transparent',
                    boxShadow: isActive ? '0 0 8px rgba(0,255,255,0.3)' : 'none',
                  }}
                >
                  {g}
                </div>
              );
            })}
          </div>
        </div>

        {/* Gas Pedal */}
        <div className="pixel-border p-3" style={{ background: 'rgba(20,20,40,0.9)' }}>
          <h3 className="pixel-text text-xs text-yellow-400 mb-2">🦶 GAZ PEDALI</h3>
          <button
            className={`w-full py-6 md:py-10 pixel-btn pixel-text text-xl md:text-2xl transition-all select-none ${
              isGasPressed
                ? 'bg-gradient-to-b from-orange-600 to-red-900 text-white'
                : 'bg-gradient-to-b from-gray-600 to-gray-900 text-gray-300'
            }`}
            onPointerDown={startGas}
            onPointerUp={stopGas}
            onPointerLeave={stopGas}
            style={{
              transform: isGasPressed ? 'translateY(3px) scale(0.98)' : 'translateY(0)',
              boxShadow: isGasPressed
                ? '2px 2px 0px #000, inset 0 0 20px rgba(255,100,0,0.3)'
                : '4px 4px 0px #000',
            }}
          >
            {isGasPressed ? '🔥 GAZDA! 🔥' : '⬇️ BASILI TUT - GAZ ⬇️'}
          </button>
          {isGasPressed && rpm > 4000 && (
            <div className="mt-2 text-center">
              <div className="pixel-text text-xs text-red-400" style={{ animation: 'flicker 0.15s infinite' }}>
                ⚡ YÜKSEK DEVİR - DİKKAT! ⚡
              </div>
            </div>
          )}
        </div>

        {/* Cylinder Visualization */}
        <div className="pixel-border p-3" style={{ background: 'rgba(20,20,40,0.9)' }}>
          <h3 className="pixel-text text-xs text-yellow-400 mb-2">🔧 SİLİNDİR AKTİVİTESİ</h3>
          <div className="flex justify-center gap-1 md:gap-2 flex-wrap">
            {cylinderFires.map((firing, i) => (
              <div
                key={i}
                className="relative border-2 border-gray-600 overflow-hidden"
                style={{
                  width: engine.cylinders > 6 ? '36px' : '44px',
                  height: engine.cylinders > 6 ? '50px' : '60px',
                  background: firing
                    ? 'linear-gradient(to top, #ff2200 0%, #ff8800 40%, #ffcc00 100%)'
                    : 'linear-gradient(to top, #222 0%, #444 100%)',
                  transition: 'background 0.08s',
                  boxShadow: firing ? '0 0 8px rgba(255,100,0,0.5)' : 'none',
                }}
              >
                {/* Piston */}
                <div
                  className="absolute left-1 right-1 border border-gray-500"
                  style={{
                    height: '25%',
                    top: firing ? '5%' : '55%',
                    background: 'linear-gradient(180deg, #999 0%, #666 100%)',
                    transition: 'top 0.08s',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.3)',
                  }}
                />
                {/* Number */}
                <div className="absolute bottom-0 left-0 right-0 text-center pixel-text" style={{ fontSize: '7px', color: '#888' }}>
                  #{i + 1}
                </div>
              </div>
            ))}
          </div>
          {/* Engine config label */}
          <div className="text-center mt-2">
            <span className="pixel-text text-xs text-gray-500">
              {engine.config} | {engine.aspiration} | {engine.displacement}
            </span>
          </div>
        </div>

        {/* Signature */}
        <div className="text-center py-4 mt-4 border-t border-gray-800">
          <div className="pixel-text text-xs text-gray-400 mb-1">
            ✍️ Orxan.rpm tarafından düzenlenmişdir.
          </div>
          <div className="pixel-text text-xs text-gray-600">
            © Pixel Motor Simulator | 2024
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== MAIN APP ====================
export default function App() {
  const [gameState, setGameState] = useState<GameState>('intro');
  const [selectedEngine, setSelectedEngine] = useState<string>('');

  const handleIntroComplete = () => setGameState('selection');

  const handleEngineSelect = (engine: string) => {
    setSelectedEngine(engine);
    setGameState('collision');
  };

  const handleCollisionComplete = useCallback(() => {
    setGameState('engine');
  }, []);

  return (
    <div className="w-screen h-screen overflow-hidden bg-black">
      {gameState === 'intro' && <IntroScreen onComplete={handleIntroComplete} />}
      {gameState === 'selection' && <SelectionScreen onSelect={handleEngineSelect} />}
      {gameState === 'collision' && <CollisionScreen onComplete={handleCollisionComplete} />}
      {gameState === 'engine' && <EngineScreen engineKey={selectedEngine} />}
    </div>
  );
}
