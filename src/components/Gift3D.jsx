import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const THEMES = {
  red:   { base: '#B92325', dot: '#F4DC9A' },
  green: { base: '#0D513C', dot: '#F4DC9A' },
  ivory: { base: '#F3E7CF', dot: '#C79A3F' },
}
// cam = [distance, height of the point the camera looks at]
const VARIANTS = {
  open:     { theme: 'red',   open: true,  sparks: 26, cam: [7.6, 1.45] },
  surprise: { theme: 'green', open: true,  sparks: 44, cam: [7.6, 1.45] },
  wrapped:  { theme: 'ivory', open: false, sparks: 12, cam: [6.0, 0.95] },
  envelope: { theme: null,    open: false, sparks: 14, cam: [6.4, 0.95], envelope: true },
  reveal:   { theme: 'red',   open: true,  sparks: 16, cam: [7.6, 1.45], reveal: true },
}

/* ---------- small canvas-drawn textures ---------- */
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')] }
const texture = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t }

function paperTexture({ base, dot }) {
  const [c, g] = canvas(256, 256)
  g.fillStyle = base; g.fillRect(0, 0, 256, 256)
  const sheen = g.createLinearGradient(0, 0, 256, 256)
  sheen.addColorStop(0, 'rgba(255,255,255,.12)'); sheen.addColorStop(.5, 'rgba(0,0,0,.07)'); sheen.addColorStop(1, 'rgba(255,255,255,.1)')
  g.fillStyle = sheen; g.fillRect(0, 0, 256, 256)
  g.fillStyle = dot; g.globalAlpha = .6
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const cx = x * 64 + (y % 2 ? 48 : 16), cy = y * 64 + 32
    g.beginPath()
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 2 : 6; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) }
    g.closePath(); g.fill()
  }
  const t = texture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2)
  return t
}

function envelopeTexture() {
  const [c, g] = canvas(512, 340)
  g.fillStyle = '#FFF8E9'; g.fillRect(0, 0, 512, 340)
  const s = g.createLinearGradient(0, 0, 512, 340)
  s.addColorStop(0, 'rgba(255,255,255,.5)'); s.addColorStop(1, 'rgba(214,190,140,.28)')
  g.fillStyle = s; g.fillRect(0, 0, 512, 340)
  g.strokeStyle = 'rgba(199,154,63,.75)'; g.lineWidth = 3; g.strokeRect(14, 14, 484, 312)
  g.strokeStyle = 'rgba(199,154,63,.35)'; g.lineWidth = 2
  g.beginPath(); g.moveTo(14, 326); g.lineTo(256, 190); g.lineTo(498, 326); g.stroke()
  return texture(c)
}

const glowTexture = () => {
  const [c, g] = canvas(128, 128)
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  r.addColorStop(0, 'rgba(255,238,175,1)'); r.addColorStop(.45, 'rgba(255,205,100,.55)'); r.addColorStop(1, 'rgba(255,190,80,0)')
  g.fillStyle = r; g.fillRect(0, 0, 128, 128)
  return texture(c)
}
const beamTexture = () => {
  const [c, g] = canvas(128, 256)
  const v = g.createLinearGradient(0, 256, 0, 0)
  v.addColorStop(0, 'rgba(255,226,150,.95)'); v.addColorStop(1, 'rgba(255,226,150,0)')
  g.fillStyle = v; g.fillRect(0, 0, 128, 256)
  g.globalCompositeOperation = 'destination-in'
  const h = g.createLinearGradient(0, 0, 128, 0)
  h.addColorStop(0, 'rgba(0,0,0,0)'); h.addColorStop(.5, 'rgba(0,0,0,1)'); h.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = h; g.fillRect(0, 0, 128, 256)
  return texture(c)
}
const sparkTexture = () => {
  const [c, g] = canvas(64, 64)
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,230,160,.9)'); r.addColorStop(1, 'rgba(255,200,90,0)')
  g.fillStyle = r; g.fillRect(0, 0, 64, 64)
  g.strokeStyle = 'rgba(255,245,210,.9)'; g.lineWidth = 2
  g.beginPath(); g.moveTo(32, 2); g.lineTo(32, 62); g.moveTo(2, 32); g.lineTo(62, 32); g.stroke()
  return texture(c)
}
const shadowTexture = () => {
  const [c, g] = canvas(128, 128)
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  r.addColorStop(0, 'rgba(10,30,22,.75)'); r.addColorStop(.6, 'rgba(10,30,22,.25)'); r.addColorStop(1, 'rgba(10,30,22,0)')
  g.fillStyle = r; g.fillRect(0, 0, 128, 128)
  return texture(c)
}

/* ---------- geometry ---------- */
function makeBow(mat) {
  const bow = new THREE.Group()
  const loops = 6
  for (let i = 0; i < loops; i++) {
    const big = i % 2 === 0
    const rx = big ? .34 : .26, ry = big ? .2 : .15
    const shape = new THREE.Shape(); shape.absellipse(0, 0, rx, ry, 0, Math.PI * 2, false)
    const hole = new THREE.Path();   hole.absellipse(0, 0, rx - .04, ry - .04, 0, Math.PI * 2, true)
    shape.holes.push(hole)
    const geo = new THREE.ExtrudeGeometry(shape, { depth: .2, curveSegments: 28, bevelEnabled: true, bevelThickness: .01, bevelSize: .01, bevelSegments: 2 })
    geo.translate(0, 0, -.1)
    const loop = new THREE.Mesh(geo, mat)
    loop.position.set(rx - .02, ry + .015, 0)
    loop.rotation.z = big ? .26 : .1
    const holder = new THREE.Group()
    holder.rotation.y = (i / loops) * Math.PI * 2 + (big ? 0 : .12)
    holder.add(loop); bow.add(holder)
  }
  for (const [ry, tilt] of [[.5, .32], [3.5, .26]]) {          // two hanging tails
    const tail = new THREE.Mesh(new RoundedBoxGeometry(.2, .03, .62, 2, .012), mat)
    tail.geometry.translate(0, 0, .32)
    tail.position.y = .05; tail.rotation.set(tilt, ry, 0, 'YXZ')
    bow.add(tail)
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(.14, 32, 20), mat)
  knot.scale.set(1, .8, 1); knot.position.y = .1
  bow.add(knot)
  return bow
}

function makeGift(paper, ribbon) {
  const root = new THREE.Group()
  const part = (geo, mat, y, parent) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; parent.add(m); return m }
  part(new RoundedBoxGeometry(1.5, 1.1, 1.5, 4, .045), paper, .55, root)
  part(new RoundedBoxGeometry(.26, 1.12, 1.54, 3, .02), ribbon, .55, root)
  part(new RoundedBoxGeometry(1.54, 1.12, .26, 3, .02), ribbon, .55, root)
  const lid = new THREE.Group(); lid.position.y = 1.1; root.add(lid)
  part(new RoundedBoxGeometry(1.64, .28, 1.64, 4, .05), paper, .14, lid)
  part(new RoundedBoxGeometry(.26, .3, 1.68, 3, .02), ribbon, .14, lid)
  part(new RoundedBoxGeometry(1.68, .32, .26, 3, .02), ribbon, .14, lid)
  const bow = makeBow(ribbon); bow.position.y = .3; lid.add(bow)
  return { root, lid }
}

function makeEnvelope(own) {
  const root = new THREE.Group()
  const map = envelopeTexture(); own.push(map)
  const paper = new THREE.MeshPhysicalMaterial({ map, roughness: .55, clearcoat: .15 })
  const flapMat = new THREE.MeshPhysicalMaterial({ color: '#F1E5D1', roughness: .5, clearcoat: .2 })
  const body = new THREE.Mesh(new RoundedBoxGeometry(2, 1.35, .07, 3, .03), paper)
  body.position.y = .95; root.add(body)
  const s = new THREE.Shape(); s.moveTo(-1, .675); s.lineTo(1, .675); s.lineTo(0, -.12); s.closePath()
  const flap = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelSize: .012, bevelThickness: .01, bevelSegments: 2 }), flapMat)
  flap.position.set(0, .95, .036); root.add(flap)
  const wax = new THREE.MeshPhysicalMaterial({ color: '#B92325', roughness: .3, clearcoat: .8, clearcoatRoughness: .2 })
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(.17, .19, .05, 40), wax)
  seal.rotation.x = Math.PI / 2; seal.position.set(0, .86, .1); root.add(seal)
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.115, .014, 12, 40), new THREE.MeshStandardMaterial({ color: '#E8C56E', metalness: .9, roughness: .3 }))
  ring.position.set(0, .86, .128); root.add(ring)
  root.rotation.z = -.1
  return root
}

function makeSparks(n, spread, base, top, map) {
  const pos = new Float32Array(n * 3), meta = []
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() - .5) * spread
    pos[i * 3 + 1] = base + Math.random() * (top - base)
    pos[i * 3 + 2] = (Math.random() - .5) * spread
    meta.push({ s: .15 + Math.random() * .3, p: Math.random() * 6 })
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const mat = new THREE.PointsMaterial({ size: .17, map, color: '#ffe29a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  const points = new THREE.Points(geo, mat)
  points.frustumCulled = false
  points.update = (dt, t) => {
    for (let i = 0; i < n; i++) {
      pos[i * 3 + 1] += meta[i].s * dt
      pos[i * 3] += Math.sin(t * .8 + meta[i].p) * .002
      if (pos[i * 3 + 1] > top) pos[i * 3 + 1] = base
    }
    geo.attributes.position.needsUpdate = true
  }
  return points
}

/* ---------- component ---------- */
const LID_POSE = { x: .35, y: 2.15, z: -.35, rx: .45, ry: .5, rz: -.3 }
const LID_CLOSED = { x: 0, y: 1.1, z: 0, rx: 0, ry: 0, rz: 0 }
const easeOutBack = (k) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2) }

export default function Gift3D({ variant = 'open', opened = false, fallback = null }) {
  const host = useRef(null)
  const state = useRef({ opened: false, at: 0, kick: null })
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const el = host.current
    const cfg = VARIANTS[variant] || VARIANTS.open
    let renderer
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }) }
    catch { setFailed(true); return }

    const own = []                              // textures to dispose later
    const scene = new THREE.Scene()
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setClearColor(0x000000, 0)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block'
    el.appendChild(renderer.domElement)

    const pmrem = new THREE.PMREMGenerator(renderer)
    const envTex = pmrem.fromScene(new RoomEnvironment(), .04).texture
    scene.environment = envTex
    scene.environmentIntensity = .85

    const key = new THREE.DirectionalLight('#fff0d6', 1.6); key.position.set(3, 5, 4); scene.add(key)
    const rim = new THREE.DirectionalLight('#ffd27a', 1.0); rim.position.set(-4, 2.5, -3); scene.add(rim)
    scene.add(new THREE.AmbientLight('#ffffff', .15))

    const camera = new THREE.PerspectiveCamera(30, 1, .1, 50)
    camera.position.set(0, cfg.cam[1] + 1.1, cfg.cam[0])
    camera.lookAt(0, cfg.cam[1], 0)

    // soft contact shadow
    const shadowMap = shadowTexture(); own.push(shadowMap)
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3, 3),
      new THREE.MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false, opacity: .3 }))
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -.02; scene.add(shadow)

    const sway = new THREE.Group(); scene.add(sway)
    let lid = null, glow = null, beam = null, inner = null, giftRoot = null

    if (cfg.envelope) {
      sway.add(makeEnvelope(own))
    } else {
      const th = THEMES[cfg.theme]
      const map = paperTexture(th); own.push(map)
      const paper = new THREE.MeshPhysicalMaterial({ map, roughness: .4, clearcoat: .55, clearcoatRoughness: .3 })
      const ribbon = new THREE.MeshStandardMaterial({ color: '#E8C56E', metalness: .9, roughness: .26 })
      const gift = makeGift(paper, ribbon)
      sway.add(gift.root); giftRoot = gift.root
      if (cfg.open) {
        lid = gift.lid
        const gt = glowTexture(), bt = beamTexture(); own.push(gt, bt)
        glow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5),
          new THREE.MeshBasicMaterial({ map: gt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .8 }))
        glow.rotation.x = -Math.PI / 2; glow.position.y = 1.11; gift.root.add(glow)
        beam = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.8),
          new THREE.MeshBasicMaterial({ map: bt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .55 }))
        beam.position.set(0, 2.5, -.2); scene.add(beam)
        inner = new THREE.PointLight('#ffcf70', 7, 5, 2); inner.position.set(0, 1.5, 0); gift.root.add(inner)
      }
    }

    const sparkMap = sparkTexture(); own.push(sparkMap)
    const sparks = cfg.open ? makeSparks(cfg.sparks, 1.3, 1.2, 3.5, sparkMap) : makeSparks(cfg.sparks, 2.8, 0, 2.4, sparkMap)
    scene.add(sparks)

    let burst = null, burstAt = -1
    const BN = 90, bpos = new Float32Array(BN * 3), bvel = new Float32Array(BN * 3)
    if (cfg.reveal) {
      const bgeo = new THREE.BufferGeometry(); bgeo.setAttribute('position', new THREE.BufferAttribute(bpos, 3))
      burst = new THREE.Points(bgeo, new THREE.PointsMaterial({ size: .22, map: sparkMap, color: '#ffe29a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }))
      burst.frustumCulled = false; scene.add(burst)
    }

    const progress = () => {
      if (!cfg.reveal) return 1
      const s = state.current
      if (!s.opened) return 0
      return reduced ? 1 : Math.min((performance.now() - s.at) / 1300, 1)
    }
    const animate = (t, dt) => {
      const k = progress(), e = k >= 1 ? 1 : easeOutBack(k)
      sway.rotation.y = Math.sin(t * .55) * .5 - .15
      sway.position.y = Math.sin(t * 1.1) * .05 + .05
      shadow.material.opacity = .32 - sway.position.y * .8
      if (giftRoot) giftRoot.rotation.z = cfg.reveal && k === 0 ? Math.sin(t * 9) * Math.max(0, Math.sin(t * 1.1) - .55) * .12 : 0
      if (lid) {
        const C = cfg.reveal ? LID_CLOSED : LID_POSE, P = LID_POSE
        lid.position.set(C.x + (P.x - C.x) * e, C.y + (P.y - C.y) * e + (k >= 1 ? Math.sin(t * 1.3) * .06 : 0), C.z + (P.z - C.z) * e)
        lid.rotation.set(C.rx + (P.rx - C.rx) * e, C.ry + (P.ry - C.ry) * e, C.rz + (P.rz - C.rz) * e + (k >= 1 ? Math.sin(t * .9) * .04 : 0))
      }
      const vis = cfg.reveal ? Math.min(1, Math.max(0, (k - .15) / .5)) : 1
      if (glow) glow.material.opacity = (.78 + Math.sin(t * 2) * .12) * vis
      if (beam) beam.material.opacity = .55 * vis
      if (inner) inner.intensity = 7 * vis
      sparks.material.opacity = cfg.reveal ? .35 + .65 * vis : 1
      if (burst && k > 0) {
        if (burstAt < 0) {
          burstAt = t
          for (let i = 0; i < BN; i++) {
            const a = Math.random() * Math.PI * 2, r = .6 + Math.random() * 1.6
            bpos[i * 3] = 0; bpos[i * 3 + 1] = 1.2; bpos[i * 3 + 2] = 0
            bvel[i * 3] = Math.cos(a) * r; bvel[i * 3 + 1] = 1.8 + Math.random() * 2.4; bvel[i * 3 + 2] = Math.sin(a) * r * .6
          }
        }
        for (let i = 0; i < BN; i++) {
          bvel[i * 3 + 1] -= 2.6 * dt
          bpos[i * 3] += bvel[i * 3] * dt; bpos[i * 3 + 1] += bvel[i * 3 + 1] * dt; bpos[i * 3 + 2] += bvel[i * 3 + 2] * dt
        }
        burst.geometry.attributes.position.needsUpdate = true
        burst.material.opacity = reduced ? 0 : Math.max(0, 1 - (t - burstAt) / 1.8)
      }
      sparks.update(dt, t)
    }

    const resize = () => {
      const w = el.clientWidth || 160, h = el.clientHeight || 160
      renderer.setSize(w, h, false)
      camera.aspect = w / h; camera.updateProjectionMatrix()
      if (reduced) { animate(.9, 0); renderer.render(scene, camera) }
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ro = new ResizeObserver(resize); ro.observe(el)
    resize()
    state.current.kick = () => { if (reduced) { animate(.9, 0); renderer.render(scene, camera) } }

    let raf = 0, running = false, last = 0, t = 0
    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, .05); last = now; t += dt
      animate(t, dt); renderer.render(scene, camera)
      raf = requestAnimationFrame(tick)
    }
    const start = () => { if (running || reduced) return; running = true; last = performance.now(); raf = requestAnimationFrame(tick) }
    const stop = () => { running = false; cancelAnimationFrame(raf) }
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()))
    io.observe(el)

    return () => {
      stop(); io.disconnect(); ro.disconnect(); state.current.kick = null
      scene.traverse((o) => {
        o.geometry?.dispose?.()
        const m = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []
        m.forEach((x) => x.dispose())
      })
      own.forEach((x) => x.dispose()); envTex.dispose(); pmrem.dispose()
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove()
    }
  }, [variant])

  useEffect(() => {
    const s = state.current
    s.opened = opened; s.at = performance.now(); s.kick?.()
  }, [opened])

  if (failed) return fallback
  return <div ref={host} className="gl3d" role="img" aria-hidden="true" />
}