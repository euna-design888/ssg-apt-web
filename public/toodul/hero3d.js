// 투덜이 입체: 그림(toodul.webp)을 깊이 그림(toodul-depth.png)만큼 앞뒤로 밀어 만든 3D 표면
// ponytail: 앞면만 있는 입체라 좌우 약 16도까지만 돌린다. 한 바퀴 돌리려면 진짜 3D 모델(glb)로 교체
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
    const gl = new T.WebGLRenderer({ antialias: true, alpha: true })
    gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.outputColorSpace = T.LinearSRGBColorSpace
    const fit = () => { cam.aspect = box.clientWidth / box.clientHeight; cam.updateProjectionMatrix(); gl.setSize(box.clientWidth, box.clientHeight) }
    fit(); new ResizeObserver(fit).observe(box)
    let tx = 0, ty = 0, last = -9e9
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
      gl.render(scene, cam)
    }
    draw(0); box.append(gl.domElement); img.style.visibility = 'hidden'
    new IntersectionObserver(([e]) => gl.setAnimationLoop(e.isIntersecting ? draw : null)).observe(box)
  } catch (e) { console.warn('3D를 못 띄워 그림으로 보여 줌', e) }
})()
