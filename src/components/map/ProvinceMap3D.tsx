import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { arcPoints, bboxOf, makeProjector, type Boundary, type Poly } from '../../lib/mapGeo'

export type MapMarker = { key: string; lat: number; lon: number; names: string[]; indices: number[]; precision: 'site' | 'town' | 'area' }
export type MapCtrl = { reset: () => void; zoomBy: (f: number) => void }
type Props = {
  slug: string; boundary: Boundary; markers: MapMarker[]; tint: string
  selected: string | null; hover: string | null
  onSelect: (key: string | null) => void; onHover: (key: string | null) => void
  tipEl: MutableRefObject<HTMLElement | null>; ctrlRef: MutableRefObject<MapCtrl | null>; reduced: boolean; running: boolean
}
const SPAN = 12, DEPTH = 0.32, clamp = THREE.MathUtils.clamp

const shapesOf = (polys: Poly[], proj: (lo: number, la: number) => [number, number]) => polys.map(poly => {
  const pts = (r: [number, number][]) => r.map(([lo, la]) => { const [x, y] = proj(lo, la); return new THREE.Vector2(x, y) })
  const s = new THREE.Shape(pts(poly[0])); poly.slice(1).forEach(h => s.holes.push(new THREE.Path(pts(h)))); return s
})
const extrude = (polys: Poly[], proj: (lo: number, la: number) => [number, number], depth: number) => {
  const g = new THREE.ExtrudeGeometry(shapesOf(polys, proj), { depth, bevelEnabled: false, curveSegments: 1 })
  g.rotateX(-Math.PI / 2)            // (east, north, up) -> (x, y up, -z): north points away from the viewer
  return g
}
const outline = (polys: Poly[], proj: (lo: number, la: number) => [number, number], y: number) => {
  const pos: number[] = []
  polys.forEach(p => { const r = p[0]; for (let i = 0; i < r.length - 1; i++) { const [x1, z1] = proj(r[i][0], r[i][1]), [x2, z2] = proj(r[i + 1][0], r[i + 1][1]); pos.push(x1, y, -z1, x2, y, -z2) } })
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); return g
}

function Marker({ pos, selected, hovered, dim, onSelect, onHover }: { pos: THREE.Vector3; selected: boolean; hovered: boolean; dim: boolean; onSelect: () => void; onHover: (on: boolean) => void }) {
  const g = useRef<THREE.Group>(null), ring = useRef<THREE.Mesh>(null), ring2 = useRef<THREE.Mesh>(null), glow = useRef<THREE.Mesh>(null)
  const st = useRef({ hs: 0, ph: Math.random() })
  const { gl } = useThree()
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05), S = st.current
    S.hs += (((hovered || selected) ? 1 : 0) - S.hs) * (1 - Math.exp(-dt * 9)); S.ph += dt * 0.45        // constant pulse rate: hover never changes it
    if (g.current) g.current.scale.setScalar(1 + S.hs * 0.35)
    const a = S.ph % 1, b = (S.ph + 0.5) % 1, k = dim ? 0.4 : 1
    const set = (me: THREE.Mesh | null, sc: number, op: number) => { if (!me) return; me.scale.setScalar(sc); (me.material as THREE.MeshBasicMaterial).opacity = clamp(op, 0, 1) * k }
    set(ring.current, 1 + a * 2.4, (1 - a) * 0.6); set(ring2.current, 1 + b * 2.4, selected ? (1 - b) * 0.5 : 0); set(glow.current, 1, 0.25 + S.hs * 0.2)
  })
  return (
    <group ref={g} position={pos}>
      <mesh ref={glow} rotation-x={-Math.PI / 2}><circleGeometry args={[0.34, 28]} /><meshBasicMaterial color="#ffb08a" transparent depthWrite={false} /></mesh>
      <mesh ref={ring} rotation-x={-Math.PI / 2}><ringGeometry args={[0.12, 0.16, 40]} /><meshBasicMaterial color="#f08a5d" transparent depthWrite={false} /></mesh>
      <mesh ref={ring2} rotation-x={-Math.PI / 2}><ringGeometry args={[0.12, 0.16, 40]} /><meshBasicMaterial color="#f08a5d" transparent depthWrite={false} /></mesh>
      <mesh position-y={0.12}><sphereGeometry args={[0.1, 20, 16]} /><meshStandardMaterial color={selected ? '#ff7a45' : '#f08a5d'} emissive="#f08a5d" emissiveIntensity={0.35} /></mesh>
      <mesh position-y={0.06}><cylinderGeometry args={[0.012, 0.012, 0.12, 8]} /><meshBasicMaterial color="#ffffff" /></mesh>
      <mesh position-y={0.12}
        onPointerOver={e => { e.stopPropagation(); onHover(true); gl.domElement.style.cursor = 'pointer' }}
        onPointerOut={() => { onHover(false); gl.domElement.style.cursor = '' }}
        onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); if (e.delta > 6) return; onSelect() }}>
        <sphereGeometry args={[0.32, 12, 10]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

function Route({ pts }: { pts: THREE.Vector3[] }) {
  const { line, base } = useMemo(() => {
    const all: [number, number, number][] = []
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1]
      all.push(...arcPoints([a.x, a.y, a.z], [b.x, b.y, b.z], 0.4 + a.distanceTo(b) * 0.12, 30))
    }
    const geo = new THREE.BufferGeometry().setFromPoints(all.map(p => new THREE.Vector3(...p)))
    const l = new THREE.Line(geo, new THREE.LineDashedMaterial({ color: '#f08a5d', dashSize: 0.22, gapSize: 0.16, transparent: true, opacity: 0.9 }))
    l.computeLineDistances()
    return { line: l, base: Float32Array.from(geo.getAttribute('lineDistance').array as ArrayLike<number>) }
  }, [pts])
  const offset = useRef(0)
  // LineDashedMaterial has no dash offset, so the dashes travel by sliding the per-vertex line distances along the route
  useFrame((_, dt) => {
    offset.current += Math.min(dt, 0.05) * 0.5
    const attr = line.geometry.getAttribute('lineDistance') as THREE.BufferAttribute
    for (let i = 0; i < base.length; i++) attr.setX(i, base[i] - offset.current)
    attr.needsUpdate = true
  })
  useEffect(() => () => { line.geometry.dispose(); (line.material as THREE.Material).dispose() }, [line])
  return <primitive object={line} />
}

function Scene(p: Props) {
  const { camera, gl, size } = useThree()
  const cam = camera as THREE.PerspectiveCamera
  const focus = p.boundary.provinces[p.slug] ?? []
  const bb = useMemo(() => bboxOf(focus), [focus])
  const scale = SPAN / Math.max(bb.widthKm, bb.heightKm)
  const proj = useMemo(() => makeProjector(bb.lat, bb.lon, scale), [bb, scale])
  const geoms = useMemo(() => {
    const main = extrude(focus, proj, DEPTH), line = outline(focus, proj, DEPTH + 0.004)
    const others = Object.entries(p.boundary.provinces).filter(([s]) => s !== p.slug).map(([s, polys]) => ({ s, g: extrude(polys, proj, 0.05) }))
    return { main, line, others }
  }, [focus, proj, p.boundary, p.slug])
  useEffect(() => () => { geoms.main.dispose(); geoms.line.dispose(); geoms.others.forEach(o => o.g.dispose()) }, [geoms])
  const pos = useMemo(() => Object.fromEntries(p.markers.map(m => { const [x, y] = proj(m.lon, m.lat); return [m.key, new THREE.Vector3(x, DEPTH + 0.02, -y)] })), [p.markers, proj])
  const route = useMemo(() => p.markers.map(m => pos[m.key]), [p.markers, pos])

  // orbit camera: drag to turn, wheel or pinch to zoom, eased glide to a selected marker
  const home = useMemo(() => ({ az: 0.35, pol: 0.95, dist: SPAN * 1.45, t: new THREE.Vector3(0, 0, 0) }), [])
  const S = useRef({ az: home.az, pol: home.pol, dist: home.dist, t: home.t.clone(), g: { az: home.az, pol: home.pol, dist: home.dist, t: home.t.clone() }, drag: false, lx: 0, ly: 0, moved: 0 })
  useEffect(() => {
    const s = S.current
    p.ctrlRef.current = { reset: () => { s.g = { az: home.az, pol: home.pol, dist: home.dist, t: home.t.clone() } }, zoomBy: f => { s.g.dist = clamp(s.g.dist * f, 3.5, SPAN * 2.4) } }
    return () => { p.ctrlRef.current = null }
  }, [home, p.ctrlRef])
  useEffect(() => {
    const s = S.current
    if (p.selected && pos[p.selected]) { s.g.t.copy(pos[p.selected]); s.g.dist = 5.2; s.g.pol = 0.8 } else if (!p.selected && s.g.dist < 7) { s.g.dist = home.dist * 0.8; s.g.t.copy(home.t) }
  }, [p.selected, pos, home])
  useEffect(() => {
    const el = gl.domElement, s = S.current, pts = new Map<number, { x: number; y: number }>()
    let pinch = 0
    const dn = (e: PointerEvent) => { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); s.drag = true; s.lx = e.clientX; s.ly = e.clientY; s.moved = 0; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y) } }
    const mv = (e: PointerEvent) => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) s.g.dist = clamp(s.g.dist * (pinch / d), 3.5, SPAN * 2.4); pinch = d; return }
      const dx = e.clientX - s.lx, dy = e.clientY - s.ly; s.lx = e.clientX; s.ly = e.clientY; s.moved += Math.abs(dx) + Math.abs(dy)
      s.g.az -= dx * 0.006; s.g.pol = clamp(s.g.pol - dy * 0.005, 0.25, 1.35); s.az = s.g.az; s.pol = s.g.pol
    }
    const up = (e: PointerEvent) => { pts.delete(e.pointerId); pinch = 0; if (!pts.size) s.drag = false }
    const wheel = (e: WheelEvent) => {
      const next = clamp(s.g.dist * Math.exp(e.deltaY * (e.ctrlKey ? 0.01 : 0.0012)), 3.5, SPAN * 2.4)
      if (next === s.g.dist) return; e.preventDefault(); e.stopPropagation(); s.g.dist = next     // at a limit the page scrolls as normal
    }
    el.addEventListener('pointerdown', dn); window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: false })
    return () => { el.removeEventListener('pointerdown', dn); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); el.removeEventListener('wheel', wheel) }
  }, [gl])

  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05), s = S.current, k = 1 - Math.exp(-dt * (p.reduced ? 60 : 4.2))
    s.az += (s.g.az - s.az) * k; s.pol += (s.g.pol - s.pol) * k; s.dist += (s.g.dist - s.dist) * k; s.t.lerp(s.g.t, k)
    cam.position.set(s.t.x + s.dist * Math.sin(s.pol) * Math.sin(s.az), s.t.y + s.dist * Math.cos(s.pol), s.t.z + s.dist * Math.sin(s.pol) * Math.cos(s.az))
    cam.lookAt(s.t); cam.updateMatrixWorld()
    const key = p.hover ?? p.selected, el = p.tipEl.current   // hover / selection preview follows its marker on screen
    if (el) {
      if (key && pos[key]) { v.copy(pos[key]).project(cam); el.style.transform = `translate3d(${((v.x * 0.5 + 0.5) * size.width).toFixed(1)}px, ${((-v.y * 0.5 + 0.5) * size.height).toFixed(1)}px, 0) translate(-50%, calc(-100% - 22px))`; el.style.opacity = '1' }
      else el.style.opacity = '0'
    }
  })

  const tintC = useMemo(() => new THREE.Color().setStyle(p.tint.replace(/rgba?\(([^)]+)\)/, (_, a) => `rgb(${a.split(',').slice(0, 3).join(',')})`)).lerp(new THREE.Color('#ffffff'), 0.45), [p.tint])
  return (
    <>
      <hemisphereLight args={['#ffffff', '#cfe3f3', 0.95]} /><directionalLight position={[6, 10, 5]} intensity={1.6} color="#fff3e0" /><directionalLight position={[-6, 4, -4]} intensity={0.4} color="#bcd8f5" />
      <mesh rotation-x={-Math.PI / 2} position-y={-0.02}><circleGeometry args={[SPAN * 2.2, 64]} /><meshBasicMaterial color="#e6f1fa" transparent opacity={0.9} /></mesh>
      {geoms.others.map(o => <mesh key={o.s} geometry={o.g}><meshStandardMaterial color="#dfe8f0" roughness={1} /></mesh>)}
      <mesh geometry={geoms.main}>
        <meshStandardMaterial attach="material-0" color={tintC} roughness={0.95} />
        <meshStandardMaterial attach="material-1" color={tintC.clone().multiplyScalar(0.82)} roughness={1} />
      </mesh>
      <lineSegments geometry={geoms.line}><lineBasicMaterial color="#1c2b3d" transparent opacity={0.55} /></lineSegments>
      <Route pts={route} />
      {p.markers.map(m => <Marker key={m.key} pos={pos[m.key]} selected={p.selected === m.key} hovered={p.hover === m.key} dim={!!p.selected && p.selected !== m.key}
        onSelect={() => p.onSelect(p.selected === m.key ? null : m.key)} onHover={on => p.onHover(on ? m.key : null)} />)}
    </>
  )
}

export default function ProvinceMap3D(props: Props) {
  return (
    <Canvas frameloop={props.running ? 'always' : 'never'} dpr={[1, 1.6]} camera={{ fov: 36, near: 0.1, far: 200, position: [0, 12, 14] }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }} style={{ touchAction: 'pan-y' }}>
      <Scene {...props} />
    </Canvas>
  )
}
