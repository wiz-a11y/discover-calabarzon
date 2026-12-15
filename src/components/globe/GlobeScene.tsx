import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { provinceIndex } from '../../data/provinceIndex'
import { geo, REGION } from '../../data/provinceGeo'
import { getEarthMaps } from './earthTextures'

type LoadedTex = {
  tex: THREE.Texture
  fallback: boolean
}

export type Ctrl = {
  zoomBy: (factor: number) => void; reset: () => void; focusRegion: () => void
  release: () => void                                              // unlock controls and return to the home view (after a province visit)
  enter: (slug: string) => void                                   // cinematic focus: lock controls, zoom to the pin
  screenPos: (slug: string) => { x: number; y: number } | null     // pin position in canvas pixels
}
type Shared = {
  running: boolean                            // true while the globe is on screen (drives the render loop and the texture retry)
  active: string | null
  onSelect: (slug: string | null) => void
  ctrlRef: MutableRefObject<Ctrl | null>
  labelEls: MutableRefObject<Record<string, HTMLElement | null>>
  hoverRef: MutableRefObject<string | null>
  enterRef: MutableRefObject<string | null>   // province being entered: the others fade out
  clusterEl: MutableRefObject<HTMLElement | null>
  entrance: MutableRefObject<{ t: number }>
  scrollSpin: MutableRefObject<{ v: number }>
  shift: MutableRefObject<{ x: number; y: number }>
  reduced: boolean
}

// Cloud layer tuning: radius is slightly above the Earth, opacity is the maximum cloud density, drift is relative to the Earth (rad/s)
const CLOUD_RADIUS = 1.006, CLOUD_OPACITY = 0.55, CLOUD_DRIFT = 0.011, PIN_RADIUS = 1.0015   // ~10 km above the surface: close enough that parallax cannot shift a marker off its true position when viewed obliquely
const EARTH_LIFT = 0.14   // gentle emissive lift so the deep-blue oceans stay bright and airy
const D_MIN = 1.14, D_MAX = 5.2, D_HOME = 3.6, D_FOCUS = 1.24, D_ENTER = 1.17, D_REGION = 1.9
const clamp = THREE.MathUtils.clamp
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

// lat/lon -> point on a unit sphere, matching three's SphereGeometry + an equirectangular texture
export const toVec = (lat: number, lon: number, r = 1) => {
  const p = THREE.MathUtils.degToRad(lat), l = THREE.MathUtils.degToRad(lon)
  return new THREE.Vector3(r * Math.cos(p) * Math.cos(l), r * Math.sin(p), -r * Math.cos(p) * Math.sin(l))
}
// globe rotation (x = pitch, y = yaw) that turns a lat/lon toward the camera with north kept up
function faceAngles(lat: number, lon: number) {
  const v = toVec(lat, lon), ry = -Math.atan2(v.x, v.z), z2 = -v.x * Math.sin(ry) + v.z * Math.cos(ry)
  return { rx: Math.atan2(v.y, z2), ry }
}

const slugs = provinceIndex.map(p => p.slug)
const pinPos = Object.fromEntries(slugs.map(s => [s, toVec(geo[s].lat, geo[s].lon, PIN_RADIUS)])) as Record<string, THREE.Vector3>
const regionPos = toVec(REGION.lat, REGION.lon, PIN_RADIUS)

/* ---------------- pin: glowing core, pulsing ring(s), constant-ish screen size ---------------- */
const R0 = 1                // pin geometry is built in units of the core radius; the group scale below turns that into world units
const HIT_MAX = 0.003      // world radius cap (~19 km): the closest pair of markers is ~42 km apart, so hit areas never overlap
type PinProps = { slug: string; selected: boolean; onSelect: (s: string) => void; labelEls: Shared['labelEls']; hoverRef: Shared['hoverRef']; enterRef: Shared['enterRef'] }
function Pin({ slug, selected, onSelect, labelEls, hoverRef, enterRef }: PinProps) {
  const pos = pinPos[slug]
  const g = useRef<THREE.Group>(null), r1 = useRef<THREE.Mesh>(null), r2 = useRef<THREE.Mesh>(null)
  const core = useRef<THREE.Mesh>(null), glow = useRef<THREE.Mesh>(null), edge = useRef<THREE.Mesh>(null), hit = useRef<THREE.Mesh>(null)
  const shadow = useRef<THREE.Mesh>(null)
  // ONE state object driven only by this useFrame: hover amount, fade amount and ring phase.
  const st = useRef({ hs: 0, fade: 0, ph: Math.random(), lastHov: false })
  const quat = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), pos.clone().normalize()), [pos])
  const { gl } = useThree()
  // hover is a single shared value (hoverRef); pointer handlers only write it, never animate anything
  const over = (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); if (enterRef.current) return; hoverRef.current = slug; gl.domElement.style.cursor = 'pointer' }
  const out = () => { if (hoverRef.current === slug) hoverRef.current = null; gl.domElement.style.cursor = '' }
  useFrame(({ camera, size }, rawDt) => {
    const g0 = g.current; if (!g0) return
    const dt = Math.min(rawDt, 0.05), S = st.current, entering = enterRef.current
    const hovered = hoverRef.current === slug && !entering
    S.hs += ((hovered ? 1 : 0) - S.hs) * (1 - Math.exp(-dt * 9))                                   // eased hover 0..1
    S.fade += ((entering && entering !== slug ? 1 : 0) - S.fade) * (1 - Math.exp(-dt * 2.6))       // eased fade-out of the other pins
    S.ph += dt * (selected ? 0.55 : 0.4)    // constant-rate phase: hover never changes the ring speed, so the rings cannot jump
    const vis = 1 - S.fade
    // Marker size is set in SCREEN pixels (2.8 px zoomed out .. 7 px zoomed in), converted to world units at the surface.
    // The marker therefore stays small relative to the ~40-60 km spacing between provinces instead of swelling into one blob.
    const dSurf = Math.max(0.08, camera.position.z - 1)
    const wpp = (2 * dSurf * Math.tan(THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov) / 2)) / size.height
    const corePx = 2.8 + 4.2 * clamp((3.2 - camera.position.z) / 1.9, 0, 1)
    g0.scale.setScalar(corePx * wpp * (1 + S.hs * 0.3) * (selected ? 1.2 : 1))
    const s = g0.scale.x, p1 = S.ph % 1, p2 = (S.ph + 0.5) % 1
    const set = (m: THREE.Mesh | null, sc: number, op: number) => { if (!m) return; m.scale.setScalar(sc); (m.material as THREE.MeshBasicMaterial).opacity = clamp(op, 0, 1) * vis }
    set(r1.current, 1 + p1 * 1.6, (1 - p1) * (0.5 + S.hs * 0.22) * (selected ? 1.5 : 1))               // subtle expanding outer ring
    set(r2.current, 1 + p2 * 1.6, selected ? (1 - p2) * 0.6 : 0)
    set(glow.current, 1, 0.24 + S.hs * 0.14 + (selected ? 0.2 : 0))                                // gentle glow, stronger when selected
    set(shadow.current, 1, 0.16)
    set(core.current, 1, 1)
    set(edge.current, 1, 1)
    if (hit.current) {
      hit.current.scale.setScalar(Math.min(R0 * 2.2 * s * (1 + 0.3 * S.hs), HIT_MAX * 1.3) / s)       // sticky hit area while hovered: no edge flicker
      hit.current.visible = S.fade < 0.4
    }
    const el = labelEls.current[slug]
    if (el && S.lastHov !== hovered) { el.classList.toggle('hov', hovered); S.lastHov = hovered }
  })
  return (
    <group ref={g} position={pos} quaternion={quat}>
      <mesh ref={shadow} renderOrder={3}><circleGeometry args={[R0 * 1.9, 28]} /><meshBasicMaterial color="#27405f" transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2} /></mesh>
      <mesh ref={glow} renderOrder={3}><circleGeometry args={[R0 * 2.4, 28]} /><meshBasicMaterial color="#ffb08a" transparent depthWrite={false} polygonOffset polygonOffsetFactor={-3} /></mesh>
      <mesh ref={r1} renderOrder={3}><ringGeometry args={[R0 * 1.5, R0 * 1.95, 48]} /><meshBasicMaterial color="#f08a5d" transparent depthWrite={false} polygonOffset polygonOffsetFactor={-3} /></mesh>
      <mesh ref={r2} renderOrder={3}><ringGeometry args={[R0 * 1.5, R0 * 1.95, 48]} /><meshBasicMaterial color="#f08a5d" transparent depthWrite={false} polygonOffset polygonOffsetFactor={-3} /></mesh>
      <mesh ref={edge} renderOrder={3}><ringGeometry args={[R0 * 1.0, R0 * 1.4, 32]} /><meshBasicMaterial color="#ffffff" transparent depthWrite={false} polygonOffset polygonOffsetFactor={-4} /></mesh>
      <mesh ref={core} renderOrder={3}><circleGeometry args={[R0, 24]} /><meshBasicMaterial color={selected ? '#ff7a45' : '#f08a5d'} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-5} /></mesh>
      <mesh ref={hit} renderOrder={3} onPointerOver={over} onPointerOut={out}
        onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); if (e.delta > 6 || enterRef.current) return; onSelect(slug) }}>
        <circleGeometry args={[1, 16]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

/* ---------------- atmosphere ---------------- */
const vert = `varying vec3 vN; varying vec3 vV;
void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`
const fragOuter = `varying vec3 vN; varying vec3 vV;
void main(){ float d = abs(dot(normalize(vN), normalize(vV))); float a = pow(smoothstep(0.0, 0.42, d), 1.6) * 0.6;
  gl_FragColor = vec4(0.58, 0.8, 0.98, a); }`
const fragRim = `varying vec3 vN; varying vec3 vV;
void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(0.7, 0.88, 1.0, pow(clamp(f,0.0,1.0), 3.0) * 0.75); }`

/* ---------------- the globe ---------------- */
function Globe(p: Shared) {
  const { camera, gl, size } = useThree()
  const cam = camera as THREE.PerspectiveCamera
  const group = useRef<THREE.Group>(null), clouds = useRef<THREE.Mesh>(null)
  const [dayT, setDayT] = useState<LoadedTex | null>(null)
  const [cloudT, setCloudT] = useState<LoadedTex | null>(null)
  const texRef = useRef({ dayT, cloudT }); texRef.current = { dayT, cloudT }
  const activeRef = useRef(p.active); activeRef.current = p.active
  const sizeRef = useRef(size); sizeRef.current = size
  const home = useMemo(() => faceAngles(REGION.lat, REGION.lon), [])
  const S = useRef({
    rx: home.rx, ry: home.ry, vx: 0, vy: 0, d: D_HOME, dTarget: D_HOME, dragging: false, idleAt: 0, locked: false, fade: 0, lab: {} as Record<string, number>,
    focus: null as null | { rx: number; ry: number }, ox: 0, oy: 0,
  })
  const tmp = useMemo(() => ({ v: new THREE.Vector3(), n: new THREE.Vector3(), c: new THREE.Vector3() }), [])

  // Load Earth and cloud textures from the shared cache.
useEffect(() => {
  let alive = true

  const aniso = Math.min(8, gl.capabilities.getMaxAnisotropy())

  getEarthMaps(aniso)
    .then(maps => {
      if (!alive) return

      setDayT({
        tex: maps.day,
        fallback: maps.fallbackDay
      })

      setCloudT({
        tex: maps.clouds,
        fallback: maps.fallbackClouds
      })
    })
    .catch(error => {
      console.error('[globe] Texture loading failed:', error)
    })

  return () => {
    alive = false
  }
}, [gl])

// Retry fallback textures when the globe becomes visible.
useEffect(() => {
  if (!p.running) return

  const { dayT: d, cloudT: c } = texRef.current

  if (!d?.fallback && !c?.fallback) return

  let alive = true

  const aniso = Math.min(8, gl.capabilities.getMaxAnisotropy())

  getEarthMaps(aniso)
    .then(maps => {
      if (!alive) return

      if (d?.fallback && !maps.fallbackDay) {
        setDayT({
          tex: maps.day,
          fallback: false
        })
      }

      if (c?.fallback && !maps.fallbackClouds) {
        setCloudT({
          tex: maps.clouds,
          fallback: false
        })
      }
    })
    .catch(error => {
      console.error('[globe] Texture retry failed:', error)
    })

  return () => {
    alive = false
  }
}, [p.running, gl])
  // if the GPU drops the WebGL context (memory pressure, tab switching), re-upload the textures when it comes back
  useEffect(() => {
    const el = gl.domElement
    const lost = () => console.warn('[globe] WebGL context lost; waiting for restore')
    const restored = () => { console.info('[globe] WebGL context restored, re-uploading textures'); const { dayT: d, cloudT: c } = texRef.current; if (d) d.tex.needsUpdate = true; if (c) c.tex.needsUpdate = true }
    el.addEventListener('webglcontextlost', lost); el.addEventListener('webglcontextrestored', restored)
    return () => { el.removeEventListener('webglcontextlost', lost); el.removeEventListener('webglcontextrestored', restored) }
  }, [gl])

  // react to selection from the UI
  useEffect(() => {
    const s = S.current
    if (s.locked) return            // a cinematic enter is already steering the camera
    if (p.active) {
      const a = geo[p.active]; s.focus = faceAngles(a.lat, a.lon); s.dTarget = D_FOCUS; s.vx = s.vy = 0
    } else { s.dTarget = clamp(Math.max(s.dTarget, 2.6), 2.6, D_MAX); s.idleAt = performance.now() + 1200 }
  }, [p.active])

  // controls API for the buttons
  useEffect(() => {
    const s = S.current
    p.ctrlRef.current = {
      zoomBy: f => { s.dTarget = clamp(s.dTarget * f, D_MIN, D_MAX) },
      reset: () => { s.focus = { ...home }; s.dTarget = D_HOME; s.vx = s.vy = 0; s.idleAt = performance.now() + 1500 },
      focusRegion: () => { const r = faceAngles(REGION.lat, REGION.lon); s.focus = r; s.dTarget = D_REGION; s.vx = s.vy = 0 },
      release: () => { s.locked = false; s.focus = { ...home }; s.dTarget = D_HOME; s.vx = s.vy = 0; s.idleAt = performance.now() + 1500 },
      enter: slug => { const a = geo[slug]; s.locked = true; s.focus = faceAngles(a.lat, a.lon); s.dTarget = D_ENTER; s.vx = s.vy = 0 },
      screenPos: slug => {
        const g = group.current; if (!g) return null
        g.updateMatrixWorld(); cam.updateMatrixWorld()
        const v = pinPos[slug].clone().applyMatrix4(g.matrixWorld).project(cam), z = sizeRef.current
        return { x: (v.x * 0.5 + 0.5) * z.width, y: (-v.y * 0.5 + 0.5) * z.height }
      },
    }
    return () => { p.ctrlRef.current = null }
  }, [home, p.ctrlRef, cam])

  // drag / momentum / wheel / pinch
  useEffect(() => {
    const el = gl.domElement, s = S.current, pts = new Map<number, { x: number; y: number }>()
    let lx = 0, ly = 0, lt = 0, pinch = 0
    const sens = () => 0.0055 * clamp((s.d - 1) / 2.6, 0.06, 1)
    const down = (e: PointerEvent) => {
      if (s.locked) return
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); el.setPointerCapture?.(e.pointerId)
      s.dragging = true; s.focus = null; s.vx = s.vy = 0; lx = e.clientX; ly = e.clientY; lt = performance.now()
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y) }
    }
    const move = (e: PointerEvent) => {
      if (!pts.has(e.pointerId)) return
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (pts.size === 2) {
        const [a, b] = [...pts.values()], dist = Math.hypot(a.x - b.x, a.y - b.y)
        if (pinch) { s.dTarget = clamp(s.dTarget * (pinch / dist), D_MIN, D_MAX) }
        pinch = dist; return
      }
      const now = performance.now(), dt = Math.max(8, now - lt) / 1000
      const dx = e.clientX - lx, dy = e.clientY - ly, k = sens()
      s.ry += dx * k
      if (e.pointerType !== 'touch') s.rx = clamp(s.rx + dy * k, -1.25, 1.25)   // touch: vertical swipes scroll the page
      s.vx = clamp((dx * k) / dt, -6, 6); s.vy = e.pointerType !== 'touch' ? clamp((dy * k) / dt, -6, 6) : 0
      lx = e.clientX; ly = e.clientY; lt = now
    }
    const up = (e: PointerEvent) => {
      pts.delete(e.pointerId); pinch = 0
      if (pts.size === 0) { s.dragging = false; if (performance.now() - lt > 90) { s.vx = s.vy = 0 }; s.idleAt = performance.now() + 2500 }
    }
    const wheel = (e: WheelEvent) => {
      if (s.locked) return
      const f = Math.exp(e.deltaY * (e.ctrlKey ? 0.01 : 0.0012)), next = clamp(s.dTarget * f, D_MIN, D_MAX)
      if (next === s.dTarget) return                       // at a limit: let the page scroll (Lenis) as normal
      e.preventDefault(); e.stopPropagation()              // zooming: keep Lenis from scrolling the page
      s.dTarget = next; s.idleAt = performance.now() + 2500
    }
    el.addEventListener('pointerdown', down); window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      el.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up)
      el.removeEventListener('wheel', wheel)
    }
  }, [gl])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05), s = S.current, g = group.current
    if (!g) return
    const ent = p.reduced ? 1 : p.entrance.current.t
    // rotation: eased focus > drag momentum > slow auto-rotation
    if (s.focus) {
      const k = 1 - Math.exp(-dt * (p.reduced ? 60 : 3.4))
      s.ry += wrap(s.focus.ry - s.ry) * k; s.rx += (s.focus.rx - s.rx) * k
      if (Math.abs(wrap(s.focus.ry - s.ry)) < 0.0006 && Math.abs(s.focus.rx - s.rx) < 0.0006) s.focus = null
    } else if (!s.dragging) {
      s.ry += s.vx * dt; s.rx = clamp(s.rx + s.vy * dt, -1.25, 1.25)
      const decay = Math.exp(-dt * 3.2); s.vx *= decay; s.vy *= decay
      if (!p.reduced && !activeRef.current && performance.now() > s.idleAt && Math.abs(s.vx) < 0.02) s.ry += 0.055 * dt
    }
    s.d += (s.dTarget - s.d) * (1 - Math.exp(-dt * (p.reduced ? 60 : 4.5)))
    cam.position.set(0, 0, s.d)
    // screen-space shift so the globe sits beside the information panel
    const sh = p.shift.current, k2 = 1 - Math.exp(-dt * 4)
    s.ox += (sh.x - s.ox) * k2; s.oy += (sh.y - s.oy) * k2
    if (Math.abs(s.ox) > 0.5 || Math.abs(s.oy) > 0.5) cam.setViewOffset(size.width, size.height, s.ox, s.oy, size.width, size.height)
    else if (cam.view && cam.view.enabled) cam.clearViewOffset()

    g.rotation.set(s.rx, s.ry + (1 - ent) * 1.8 + p.scrollSpin.current.v, 0)
    g.scale.setScalar(0.78 + 0.22 * ent)
    if (clouds.current) clouds.current.rotation.y += dt * CLOUD_DRIFT   // local to the Earth group, so clouds slide slowly across the surface
    g.updateMatrixWorld(); cam.updateMatrixWorld()

    // floating labels: projected from each pin, hidden on the far side or when zoomed out
    const w = size.width, h = size.height
    const labelOp = clamp((2.6 - s.d) / 0.6, 0, 1) * ent, clusterOp = activeRef.current ? 0 : clamp((s.d - 2.0) / 0.6, 0, 1) * ent
    const place = (el: HTMLElement | null, world: THREE.Vector3, ox: number, oy: number, op: number) => {
      if (!el) return
      tmp.n.copy(world).normalize(); tmp.c.copy(cam.position).sub(world).normalize()
      const facing = tmp.n.dot(tmp.c) > 0.06
      const v = tmp.v.copy(world).project(cam)
      const x = (v.x * 0.5 + 0.5) * w + ox, y = (-v.y * 0.5 + 0.5) * h + oy
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`
      const vis = facing && v.z < 1
      el.style.opacity = vis ? op.toFixed(3) : '0'
      el.style.pointerEvents = vis && op > 0.25 ? 'auto' : 'none'      // low threshold: no on/off flicker while the cursor rests on a label
    }
    const entering = p.enterRef.current
    s.fade += ((entering ? 1 : 0) - s.fade) * (1 - Math.exp(-dt * 2.6))
    const wp = new THREE.Vector3(), kl = 1 - Math.exp(-dt * 10)
    slugs.forEach(slug => {
      wp.copy(pinPos[slug]).applyMatrix4(g.matrixWorld)
      const target = Math.max(labelOp, p.hoverRef.current === slug ? 0.92 : 0) * (entering && entering !== slug ? 1 - s.fade : 1)
      s.lab[slug] = (s.lab[slug] ?? 0) + (target - (s.lab[slug] ?? 0)) * kl                      // label visibility eases in and out
      const o = geo[slug].label; place(p.labelEls.current[slug], wp.clone(), o[0], o[1], s.lab[slug])
    })
    wp.copy(regionPos).applyMatrix4(g.matrixWorld); place(p.clusterEl.current, wp.clone(), 0, 0, clusterOp)
  })

  const day = dayT?.tex, cl = cloudT?.tex
  return (
    <>
      <ambientLight intensity={1.15} color="#fff6ec" />
      <hemisphereLight args={['#ffffff', '#cfe3f3', 0.55]} />
      <directionalLight position={[-3.2, 2.2, 4.5]} intensity={2.3} color="#fff3e0" />
      <directionalLight position={[3, -1, 2]} intensity={0.35} color="#bcd8f5" />
      <group ref={group}>
        <mesh dispose={null}>
          <sphereGeometry args={[1, 112, 80]} />
          <meshStandardMaterial map={day ?? null} color={day ? '#ffffff' : '#c9e3f5'} roughness={0.92} metalness={0}
            emissive="#ffffff" emissiveMap={day ?? null} emissiveIntensity={day ? EARTH_LIFT : 0} />
        </mesh>
        {/* separate cloud sphere: white RGBA clouds whose alpha comes from the grayscale mask */}
        {cl && (
          <mesh ref={clouds} renderOrder={1} raycast={() => null} dispose={null}>
            <sphereGeometry args={[CLOUD_RADIUS, 72, 48]} />
            <meshLambertMaterial color="#ffffff" map={cl} transparent opacity={CLOUD_OPACITY} alphaTest={0.01} depthWrite={false} />
          </mesh>)}
        {slugs.map(slug => <Pin key={slug} slug={slug} selected={p.active === slug} onSelect={p.onSelect} labelEls={p.labelEls} hoverRef={p.hoverRef} enterRef={p.enterRef} />)}
      </group>
      <mesh scale={1.1}><sphereGeometry args={[1, 64, 48]} /><shaderMaterial vertexShader={vert} fragmentShader={fragOuter} transparent depthWrite={false} side={THREE.BackSide} /></mesh>
      <mesh scale={1.018}><sphereGeometry args={[1, 64, 48]} /><shaderMaterial vertexShader={vert} fragmentShader={fragRim} transparent depthWrite={false} /></mesh>
    </>
  )
}

export default function GlobeScene(props: Shared) {
  return (
    <Canvas frameloop={props.running ? 'always' : 'never'} dpr={[1, 1.75]} camera={{ fov: 35, near: 0.02, far: 40, position: [0, 0, D_HOME] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }} style={{ touchAction: 'pan-y' }}>
      <Globe {...props} />
    </Canvas>
  )
}
