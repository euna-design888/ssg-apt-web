// 투덜이 입체: 그림(toodul.webp)을 깊이 그림(toodul-depth.png)만큼 앞뒤로 밀어 만든 3D 표면
// ponytail: 앞면만 있는 입체라 좌우 약 16도까지만 돌린다. 한 바퀴 돌리려면 진짜 3D 모델(glb)로 교체
// 머리 뒤 AI 두뇌: 점과 선이 머리에서 바깥으로 쑥 자라고, 그 뒤로 신호가 선을 타고 흐른다
function brain(T) {
  let k = 7; const rnd = () => (k = k * 16807 % 2147483647) / 2147483647
  // 옆에서 본 뇌: 큰 덩어리, 이마, 관자, 소뇌, 줄기 [x, y, 반지름x, 반지름y]
  const lobes = [[.02, .1, .9, .56], [-.5, -.02, .45, .42], [-.1, -.32, .56, .27], [.62, -.36, .32, .2], [.36, -.62, .1, .2]]
  const r = (x, y) => Math.min(...lobes.map(([a, b, c, d]) => Math.hypot((x - a) / c, (y - b) / d)))
  const P = []
  for (let n = 0; n < 9000 && P.length < 230; n++) {
    const x = rnd() * 2.1 - 1.05, y = rnd() * 1.6 - .9, q = r(x, y), rim = q > .9
    if (q > 1 || P.some(p => Math.hypot(p[0] - x, p[1] - y) < (rim ? .062 : .1))) continue
    P.push([x, y, (rnd() < .5 ? -1 : 1) * Math.sqrt(1 - q * q) * .4])
  }
  const E = new Map()
  P.forEach((p, i) => P.map((q, j) => [Math.hypot(p[0] - q[0], p[1] - q[1], (p[2] - q[2]) * .5), j]).sort((a, b) => a[0] - b[0]).slice(1, 4)
    .forEach(([d, j]) => d < .3 && E.set(Math.min(i, j) + '-' + Math.max(i, j), [i, j])))
  const far = p => Math.hypot(p[0], p[1]) / 1.05
  const make = ids => {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(ids.flatMap(i => P[i]), 3))
    g.setAttribute('d', new T.Float32BufferAttribute(ids.map(i => far(P[i])), 1))
    return g
  }
  const dark = matchMedia('(prefers-color-scheme:dark)'), c = v => new T.Color().setStyle(v, T.LinearSRGBColorSpace)
  const u = { t: { value: 0 }, grow: { value: 0 }, line: { value: c('#000') }, hot: { value: c('#000') }, px: { value: Math.min(devicePixelRatio, 2) } }
  const paint = () => { u.line.value = c(dark.matches ? '#DAD9D4' : '#55555A'); u.hot.value = c(dark.matches ? '#FFD230' : '#E39A00') }
  paint(); dark.addEventListener('change', paint)
  const mat = (dot) => new T.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false,
    vertexShader: 'attribute float d;uniform float px,t;varying float v;varying float a;void main(){v=d;a=atan(position.y,position.x);float s=pow(max(0.,sin(d*7.-t*2.2+sin(a*3.)*1.4)),10.);gl_PointSize=(5.+s*5.)*px;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float t,grow;uniform vec3 line,hot;varying float v;varying float a;void main(){float s=pow(max(0.,sin(v*7.-t*2.2+sin(a*3.)*1.4)),10.);float o=smoothstep(grow,grow-.18,v);' +
      (dot ? 'float r=length(gl_PointCoord-.5);o*=smoothstep(.5,.36,r)*mix(.75,1.,s);' : 'o*=mix(.34,.95,s);') + 'if(o<.01)discard;gl_FragColor=vec4(mix(line,hot,s),o);}'
  })
  const net = new T.Group()
  net.add(new T.LineSegments(make([...E.values()].flat()), mat(false)), new T.Points(make(P.map((_, i) => i)), mat(true)))
  net.children.forEach(o => { o.renderOrder = -2 })
  net.position.set(0, .50, -.75); net.userData.u = u
  return net
}
(async () => {
  const box = document.querySelector('.figure'), img = box.querySelector('img')
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return
  try {
    const T = await import('https://cdn.jsdelivr.net/npm/three@0.186.0/build/three.module.min.js')
    const L = new T.TextureLoader()
    const [map, dep] = await Promise.all([L.loadAsync('toodul.webp'), L.loadAsync('toodul-depth.png')])
    const w = dep.image.width, h = dep.image.height, H = 2, W = H * w / h
    const c = new OffscreenCanvas(w, h).getContext('2d')
    c.drawImage(dep.image, 0, 0)
    const px = c.getImageData(0, 0, w, h).data
    let z = Float32Array.from({ length: w * h }, (_, i) => px[i * 4] / 255)
    for (let n = 0; n < 3; n++) z = z.map((v, i) => { // 8비트 계단 없애기
      const x = i % w, y = (i / w) | 0
      return (v * 4 + z[y * w + Math.max(x - 1, 0)] + z[y * w + Math.min(x + 1, w - 1)] + z[Math.max(y - 1, 0) * w + x] + z[Math.min(y + 1, h - 1) * w + x]) / 8
    })
    const geo = new T.PlaneGeometry(W, H, w - 1, h - 1), pos = geo.attributes.position
    for (let i = 0; i < z.length; i++) pos.setZ(i, (z[i] - .5) * .62)
    geo.computeVertexNormals()
    const girl = new T.Mesh(geo, new T.ShaderMaterial({
      uniforms: { map: { value: map } }, transparent: true,
      vertexShader: 'varying vec2 u;varying vec3 n;void main(){u=uv;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      // 돌 때 빛이 표면을 따라 움직이게 살짝만 더한다
      fragmentShader: 'uniform sampler2D map;varying vec2 u;varying vec3 n;void main(){vec4 c=texture2D(map,u);if(c.a<.02)discard;float l=dot(normalize(n),normalize(vec3(-.45,.5,.75)));gl_FragColor=vec4(c.rgb*(.93+.16*l),c.a);}'
    }))
    const g = new OffscreenCanvas(128, 128).getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    r.addColorStop(0, 'rgba(0,0,0,.34)'); r.addColorStop(.5, 'rgba(0,0,0,.13)'); r.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = r; g.fillRect(0, 0, 128, 128)
    const floor = new T.Mesh(new T.PlaneGeometry(1.25, .7), new T.MeshBasicMaterial({ map: new T.CanvasTexture(g.canvas), transparent: true, depthWrite: false }))
    floor.rotation.x = -Math.PI / 2; floor.position.y = -H / 2 + .015; floor.renderOrder = -1
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 20)
    scene.add(floor, girl); cam.position.set(0, .22, 5.35); cam.lookAt(0, -.03, 0)
    const net = brain(T); scene.add(net)
    const gl = new T.WebGLRenderer({ antialias: true, alpha: true })
    gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.outputColorSpace = T.LinearSRGBColorSpace
    const fit = () => { cam.aspect = box.clientWidth / box.clientHeight; cam.updateProjectionMatrix(); gl.setSize(box.clientWidth, box.clientHeight) }
    fit(); new ResizeObserver(fit).observe(box)
    let tx = 0, ty = 0, last = -9e9, t0
    addEventListener('pointermove', e => { // 손가락·마우스 쪽을 바라본다
      const b = box.getBoundingClientRect()
      tx = T.MathUtils.clamp((e.clientX - b.left - b.width / 2) / (innerWidth * .5), -1, 1)
      ty = T.MathUtils.clamp((e.clientY - b.top - b.height * .3) / innerHeight, -1, 1)
      last = performance.now()
    }, { passive: true })
    const draw = t => {
      const idle = t - last > 2500, k = idle ? .025 : .08
      girl.rotation.y += ((idle ? Math.sin(t / 1500) * .2 : tx * .28) - girl.rotation.y) * k
      girl.rotation.x += ((idle ? 0 : ty * .07) - girl.rotation.x) * k
      const s = (t - (t0 ??= t)) / 1000, p = Math.min(s / 1.8, 1), e = 1 - (1 - p) ** 3
      net.userData.u.t.value = s; net.userData.u.grow.value = e * 1.25
      net.scale.setScalar(.55 + .45 * e); net.rotation.y = girl.rotation.y * -.9 // 투덜이와 반대로 돌아 깊이가 느껴진다
      gl.render(scene, cam)
    }
    draw(0); box.append(gl.domElement); img.style.visibility = 'hidden'
    new IntersectionObserver(([e]) => gl.setAnimationLoop(e.isIntersecting ? draw : null)).observe(box)
  } catch (e) { console.warn('3D를 못 띄워 그림으로 보여 줌', e) }
})()
