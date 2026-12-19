import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const N = 26
function Field({ visible }: { visible: { current: boolean } }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const seeds = useMemo(() => Array.from({ length: N }, () => ({
    x: (Math.random() - 0.5) * 14, y: (Math.random() - 0.5) * 7, z: -Math.random() * 6,
    s: 0.008 + Math.random() * 0.02, p: Math.random() * 6.28, v: 0.06 + Math.random() * 0.12 })), [])
  useFrame(({ clock, pointer, camera }) => {
    if (!visible.current || !mesh.current) return          // skip work when the hero is off-screen
    const t = clock.elapsedTime
    seeds.forEach((d, i) => {
      dummy.position.set(d.x + Math.sin(t * d.v + d.p) * 0.3, d.y + Math.cos(t * d.v * 0.8 + d.p) * 0.35, d.z)
      dummy.scale.setScalar(d.s)
      dummy.updateMatrix(); mesh.current!.setMatrixAt(i, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
    camera.position.x += (pointer.x * 0.35 - camera.position.x) * 0.04   // subtle camera drift
    camera.position.y += (pointer.y * 0.2 - camera.position.y) * 0.04
  })
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, N]}>
      <icosahedronGeometry args={[1, 1]} />
      <meshBasicMaterial color="#fff4e0" transparent opacity={0.32} depthWrite={false} />
    </instancedMesh>
  )
}

export default function Motes() {
  const wrap = useRef<HTMLDivElement>(null)
  const visible = useRef(true)
  const [on, setOn] = useState(true)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting; setOn(e.isIntersecting) })
    if (wrap.current) io.observe(wrap.current)
    return () => io.disconnect()
  }, [])
  return (
    <div className="motes" ref={wrap} aria-hidden>
      <Canvas frameloop={on ? 'always' : 'never'} dpr={[1, 1.5]} camera={{ position: [0, 0, 5], fov: 50 }} gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}>
        <Field visible={visible} />
      </Canvas>
    </div>
  )
}
