import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePrefersReducedMotion } from './fx';
import { seededValue } from '../lib/utils';

function useThemeColors() {
  const [colors, setColors] = useState({ ink: '#111111', red: '#B71C10', line: '#cccccc' });
  useEffect(() => {
    const read = () => {
      const cs = getComputedStyle(document.documentElement);
      setColors({
        ink: cs.getPropertyValue('--ink').trim() || '#111111',
        red: cs.getPropertyValue('--red').trim() || '#B71C10',
        line: cs.getPropertyValue('--line-3').trim() || '#888888',
      });
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);
  return colors;
}

const NODE_COUNT = 34;

function buildGraph() {
  const nodes: THREE.Vector3[] = [];
  for (let i = 0; i < NODE_COUNT; i++) {
    const theta = seededValue(i + 1) * Math.PI * 2;
    const phi = Math.acos(2 * seededValue(i + 101) - 1);
    const r = 1.55 + seededValue(i + 201) * 1.55;
    nodes.push(
      new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta) * 0.72,
        r * Math.cos(phi),
      ),
    );
  }
  const edges: [number, number][] = [];
  const seen = new Set<string>();
  nodes.forEach((n, i) => {
    const dists = nodes
      .map((m, j) => ({ j, d: n.distanceTo(m) }))
      .filter((x) => x.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 2);
    dists.forEach(({ j }) => {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!seen.has(key)) {
        seen.add(key);
        edges.push([i, j]);
      }
    });
  });
  const edgePositions = new Float32Array(edges.length * 6);
  edges.forEach(([a, b], k) => {
    edgePositions.set([nodes[a].x, nodes[a].y, nodes[a].z, nodes[b].x, nodes[b].y, nodes[b].z], k * 6);
  });
  const hot = [3, 11, 19, 27];
  return { nodes, edges, edgePositions, hot };
}

function MemoryConstellation({ colors }: { colors: { ink: string; red: string; line: string } }) {
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const graph = useMemo(() => buildGraph(), []);
  const { nodes, edgePositions, hot } = graph;

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    g.rotation.y += delta * 0.09;
    const px = state.pointer.x;
    const py = state.pointer.y;
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, py * 0.28, 0.04);
    g.position.x = THREE.MathUtils.lerp(g.position.x, px * 0.25, 0.04);
    const scroll = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
    g.position.y = THREE.MathUtils.lerp(g.position.y, scroll * 0.7, 0.05);
    if (core.current) {
      core.current.rotation.x += delta * 0.16;
      core.current.rotation.z += delta * 0.05;
    }
  });

  return (
    <group ref={group}>
      {/* edges */}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[edgePositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={colors.line} transparent opacity={0.55} />
      </lineSegments>

      {/* nodes */}
      {nodes.map((n, i) => {
        const isHot = hot.includes(i);
        return (
          <mesh key={i} position={[n.x, n.y, n.z]}>
            <sphereGeometry args={[isHot ? 0.085 : 0.042, 12, 12]} />
            <meshBasicMaterial color={isHot ? colors.red : colors.ink} transparent opacity={isHot ? 0.95 : 0.65} />
          </mesh>
        );
      })}

      {/* core: nested wireframe polyhedron */}
      <mesh ref={core}>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshBasicMaterial color={colors.ink} wireframe transparent opacity={0.24} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.68, 0]} />
        <meshBasicMaterial color={colors.red} wireframe transparent opacity={0.7} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshBasicMaterial color={colors.red} />
      </mesh>
    </group>
  );
}

/* Static SVG fallback for reduced motion / narrow screens / WebGL failure */
function ConstellationFallback() {
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" fill="none" aria-hidden="true">
      <g stroke="var(--line-3)" strokeWidth="0.8" opacity="0.7">
        <path d="M200 70 L280 110 L330 190 L300 280 L220 330 L130 310 L70 230 L90 140 L150 90 Z" />
        <path d="M200 70 L200 200 M280 110 L200 200 M330 190 L200 200 M300 280 L200 200 M220 330 L200 200 M130 310 L200 200 M70 230 L200 200 M90 140 L200 200 M150 90 L200 200" />
      </g>
      <g fill="var(--ink)" opacity="0.7">
        <circle cx="200" cy="70" r="3.5" /><circle cx="280" cy="110" r="3" /><circle cx="330" cy="190" r="3.5" />
        <circle cx="300" cy="280" r="3" /><circle cx="220" cy="330" r="3.5" /><circle cx="130" cy="310" r="3" />
        <circle cx="70" cy="230" r="3.5" /><circle cx="90" cy="140" r="3" /><circle cx="150" cy="90" r="3" />
      </g>
      <circle cx="200" cy="200" r="64" stroke="var(--ink)" strokeWidth="1" opacity="0.35" />
      <circle cx="200" cy="200" r="46" stroke="var(--red)" strokeWidth="1.2" opacity="0.75" />
      <circle cx="200" cy="200" r="5" fill="var(--red)" />
      <circle cx="278" cy="122" r="5" fill="var(--red)" />
      <circle cx="118" cy="262" r="4" fill="var(--red)" />
    </svg>
  );
}

export default function Hero3D({ className }: { className?: string }) {
  const reduced = usePrefersReducedMotion();
  const [narrow, setNarrow] = useState(false);
  const [failed, setFailed] = useState(false);
  const [inView, setInView] = useState(true);
  const wrap = useRef<HTMLDivElement>(null);
  const colors = useThemeColors();

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)');
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  useEffect(() => {
    const el = wrap.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => setInView(en.isIntersecting));
    }, { threshold: 0.02 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Detect WebGL availability once
  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl');
      if (!gl) setFailed(true);
    } catch {
      setFailed(true);
    }
  }, []);

  if (reduced || narrow || failed) {
    return (
      <div ref={wrap} className={className} aria-hidden="true">
        <ConstellationFallback />
      </div>
    );
  }

  return (
    <div ref={wrap} className={className} aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 6.4], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        frameloop={inView ? 'always' : 'never'}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
        }}
      >
        <MemoryConstellation colors={colors} />
      </Canvas>
    </div>
  );
}
