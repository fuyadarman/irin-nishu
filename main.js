// ── Happy New Year 2027 · 3D Heart Scene ─────────────────────────────
function startThreeApp() {
    if (typeof THREE === 'undefined' || typeof THREE.OrbitControls === 'undefined') {
        setTimeout(startThreeApp, 60);
        return;
    }
    const canvas = document.getElementById('bg');
    if (!canvas) { setTimeout(startThreeApp, 60); return; }

    const W = window.innerWidth || 360;
    const H = window.innerHeight || 640;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07030d);
    scene.fog = new THREE.FogExp2(0x0a0412, 0.011);

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H);
    if (THREE.sRGBEncoding !== undefined) renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 400);

    // ── Studio environment map ──
    function makeEnvTexture() {
        const c = document.createElement('canvas');
        c.width = 512; c.height = 256;
        const ctx = c.getContext('2d');
        const g = ctx.createLinearGradient(0, 0, 0, 256);
        g.addColorStop(0.00, '#ffe0a8');
        g.addColorStop(0.24, '#ff6fa8');
        g.addColorStop(0.52, '#1b0a2a');
        g.addColorStop(0.78, '#8b3bff');
        g.addColorStop(1.00, '#2a0b3a');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 512, 256);
        const spots = [
            [110, 60, 78, 'rgba(255,255,255,0.95)'],
            [400, 80, 66, 'rgba(255,225,180,0.9)'],
            [250, 200, 96, 'rgba(180,130,255,0.6)']
        ];
        spots.forEach(function (s) {
            const rg = ctx.createRadialGradient(s[0], s[1], 0, s[0], s[1], s[2]);
            rg.addColorStop(0, s[3]);
            rg.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = rg;
            ctx.fillRect(s[0] - s[2], s[1] - s[2], s[2] * 2, s[2] * 2);
        });
        const tex = new THREE.CanvasTexture(c);
        tex.mapping = THREE.EquirectangularReflectionMapping;
        if (THREE.sRGBEncoding !== undefined) tex.encoding = THREE.sRGBEncoding;
        return tex;
    }
    scene.environment = makeEnvTexture();

    // ── Controls ──
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.rotateSpeed = 0.75;
    controls.zoomSpeed = 0.9;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.5;
    controls.enablePan = false;
    controls.minDistance = 4.0;
    controls.maxDistance = 26;
    controls.minPolarAngle = 0.6;
    controls.maxPolarAngle = Math.PI - 0.6;

    // ── Lights ──
    scene.add(new THREE.HemisphereLight(0xffe6f2, 0x241040, 1.3));
    scene.add(new THREE.AmbientLight(0xffffff, 0.62));

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.7);
    keyLight.position.set(6, 9, 9);
    scene.add(keyLight);

    const goldLight = new THREE.PointLight(0xffc861, 2.4, 42);
    goldLight.position.set(-5, 3, 5);
    scene.add(goldLight);

    const roseLight = new THREE.PointLight(0xff2d6f, 2.4, 42);
    roseLight.position.set(5, -2.5, 4);
    scene.add(roseLight);

    const rimLight = new THREE.PointLight(0xffffff, 1.5, 42);
    rimLight.position.set(0, 6, -6);
    scene.add(rimLight);

    // ── Starfield (gold dust) ──
    const starCount = 900;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
        const r = 16 + Math.random() * 32;
        const t = Math.random() * Math.PI * 2;
        const p = Math.acos(2 * Math.random() - 1);
        starPos[i * 3] = r * Math.sin(p) * Math.cos(t);
        starPos[i * 3 + 1] = r * Math.cos(p) * 0.72;
        starPos[i * 3 + 2] = r * Math.sin(p) * Math.sin(t);
        const warm = Math.random();
        starCol[i * 3] = 1.0;
        starCol[i * 3 + 1] = 0.80 + warm * 0.20;
        starCol[i * 3 + 2] = 0.55 + warm * 0.40;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    const starMat = new THREE.PointsMaterial({
        size: 0.17,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // ── Glow texture ──
    function makeGlowTexture() {
        const c = document.createElement('canvas');
        c.width = c.height = 256;
        const ctx = c.getContext('2d');
        const rg = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
        rg.addColorStop(0.00, 'rgba(255,214,140,0.92)');
        rg.addColorStop(0.30, 'rgba(255,90,150,0.42)');
        rg.addColorStop(0.62, 'rgba(150,80,255,0.16)');
        rg.addColorStop(1.00, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, 256, 256);
        return new THREE.CanvasTexture(c);
    }

    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: makeGlowTexture(),
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    }));
    halo.scale.set(8.5, 8.5, 1);
    halo.position.set(0, 0, -1.6);
    scene.add(halo);

    // ── Luminous ring behind heart ──
    const ring = new THREE.Mesh(
        new THREE.TorusGeometry(2.5, 0.012, 12, 150),
        new THREE.MeshBasicMaterial({
            color: 0xffd479,
            transparent: true,
            opacity: 0.42,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        })
    );
    ring.position.set(0, 0, -0.9);
    scene.add(ring);

    // ── Heart group ──
    const heartGroup = new THREE.Group();
    heartGroup.position.set(0, 0.1, 0);
    scene.add(heartGroup);

    const heartInner = new THREE.Group();
    heartGroup.add(heartInner);
    const heartFix = new THREE.Group();
    heartInner.add(heartFix);

    // ── Loader ──
    const loaderEl = document.getElementById('loader');
    function hideLoader() { if (loaderEl) loaderEl.classList.add('hidden'); }
    const manager = new THREE.LoadingManager();
    manager.onLoad = function () { setTimeout(hideLoader, 320); };
    setTimeout(hideLoader, 6500);

    const gltfLoader = new THREE.GLTFLoader(manager);

    function tuneMaterial(mat) {
        if (!mat) return;
        if (mat.map && THREE.sRGBEncoding !== undefined) mat.map.encoding = THREE.sRGBEncoding;
        if (mat.metalness !== undefined) mat.metalness = Math.min(mat.metalness, 0.72);
        if (mat.roughness !== undefined) mat.roughness = Math.max(mat.roughness, 0.18);
        if (mat.envMapIntensity !== undefined) mat.envMapIntensity = 1.7;
        mat.needsUpdate = true;
    }

    // Try several candidate URLs (preview may rewrite relative paths)
    function assetCandidates(file) {
        const list = [];
        const push = function (u) { if (u && list.indexOf(u) === -1) list.push(u); };
        push(file);
        push(new URL(file, document.baseURI).href);
        push(window.location.origin + '/8080/' + file);
        push(window.location.origin + '/' + file);
        return list;
    }

    const HEART_H = 3.1;

    function loadHeart() {
        const urls = assetCandidates('models/heart.glb');
        let i = 0;
        function attempt() {
            if (i >= urls.length) { hideLoader(); return; }
            const url = urls[i++];
            gltfLoader.load(url, onLoaded, undefined, function () { attempt(); });
        }
        attempt();
    }

    function onLoaded(gltf) {
        const heart = gltf.scene;
        heart.traverse(function (o) {
            if (o.isMesh) {
                if (Array.isArray(o.material)) o.material.forEach(tuneMaterial);
                else tuneMaterial(o.material);
            }
        });

        heartFix.add(heart);
        heart.updateMatrixWorld(true);

        // Model is already exported upright (Y-up); just measure and center it.
        let box = new THREE.Box3().setFromObject(heartFix);
        let size = box.getSize(new THREE.Vector3());

        const center = box.getCenter(new THREE.Vector3());
        heartFix.position.set(-center.x, -center.y, -center.z);

        const s = HEART_H / Math.max(size.y, 0.001);
        heartInner.scale.setScalar(s);

        setTimeout(hideLoader, 350);
    }

    loadHeart();

    // ── Fireworks (behind the heart) ──
    const bursts = [];
    const fwGroup = new THREE.Group();
    fwGroup.position.z = -6.5;   // always BEHIND the heart
    scene.add(fwGroup);

    const FW_COLORS = [0xffd479, 0xff5f9e, 0x8b5cf6, 0x8be9ff, 0xffffff, 0xffb03a, 0xff7ad9];
    let fireworksOn = true;
    let fwTimer = 0;

    // soft round spark texture
    const sparkTex = (function () {
        const c = document.createElement('canvas');
        c.width = c.height = 64;
        const ctx = c.getContext('2d');
        const rg = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        rg.addColorStop(0.00, 'rgba(255,255,255,1)');
        rg.addColorStop(0.28, 'rgba(255,255,255,0.72)');
        rg.addColorStop(0.65, 'rgba(255,255,255,0.16)');
        rg.addColorStop(1.00, 'rgba(255,255,255,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, 64, 64);
        return new THREE.CanvasTexture(c);
    })();

    function spawnBurst(forceX, forceY) {
        const type = Math.random();
        const count = type > 0.72 ? 78 : 120;           // ring bursts use fewer particles
        const baseColor = FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];
        const secondColor = FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];

        // keep bursts spread around the heart, never dead-centre
        let ox, oy;
        if (forceX !== undefined) {
            ox = forceX; oy = forceY;
        } else {
            const side = Math.random() < 0.5 ? -1 : 1;
            ox = side * (2.4 + Math.random() * 5.6);
            oy = 0.4 + Math.random() * 5.2;
        }
        const oz = (Math.random() - 0.5) * 2.2;

        const pos = new Float32Array(count * 3);
        const col = new Float32Array(count * 3);
        const vel = [];
        const cA = new THREE.Color(baseColor);
        const cB = new THREE.Color(secondColor);

        const ringAngle = Math.random() * Math.PI * 2;
        const ringTilt = (Math.random() - 0.5) * 1.1;

        for (let i = 0; i < count; i++) {
            pos[i * 3] = ox; pos[i * 3 + 1] = oy; pos[i * 3 + 2] = oz;
            let dir;
            if (type > 0.72) {
                // flat ring / peony ring
                const a = (i / count) * Math.PI * 2;
                dir = new THREE.Vector3(
                    Math.cos(a) * Math.cos(ringAngle),
                    Math.sin(a) * Math.cos(ringTilt),
                    Math.sin(a) * Math.sin(ringAngle) + Math.cos(a) * Math.sin(ringTilt) * 0.5
                ).normalize();
                dir.multiplyScalar(0.055 + Math.random() * 0.012);
            } else {
                dir = new THREE.Vector3(
                    Math.random() * 2 - 1,
                    Math.random() * 2 - 1,
                    Math.random() * 2 - 1
                ).normalize().multiplyScalar(0.026 + Math.pow(Math.random(), 0.55) * 0.062);
            }
            vel.push(dir);
            const mix = Math.random();
            const c = cA.clone().lerp(cB, mix * 0.55);
            col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
        }

        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        g.setAttribute('color', new THREE.BufferAttribute(col, 3));

        const mat = new THREE.PointsMaterial({
            map: sparkTex,
            vertexColors: true,
            size: 0.30,
            transparent: true,
            opacity: 1,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            sizeAttenuation: true
        });
        const pts = new THREE.Points(g, mat);
        fwGroup.add(pts);

        // flash core
        const flash = new THREE.Sprite(new THREE.SpriteMaterial({
            map: sparkTex,
            color: baseColor,
            transparent: true,
            opacity: 0.95,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        }));
        flash.position.set(ox, oy, oz);
        flash.scale.setScalar(2.4);
        fwGroup.add(flash);

        bursts.push({
            pts: pts, vel: vel, flash: flash, life: 0,
            max: 1.9 + Math.random() * 1.0,
            drag: 0.975 + Math.random() * 0.012,
            gravity: 0.00065 + Math.random() * 0.0008,
            twinkle: Math.random() < 0.5
        });
    }

    // ── Camera framing ──
    const DEFAULT_TARGET = new THREE.Vector3(0, -0.75, 0);
    let userInteracted = false;

    function fitCamera() {
        const w = window.innerWidth || 360;
        const h = window.innerHeight || 640;
        const aspect = w / h;
        const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const needW = 5.2;
        const needH = 4.6;
        const dist = Math.max(needW / (2 * t * aspect), needH / (2 * t), 6.2);
        camera.position.set(0, 0.5, dist);
        controls.target.copy(DEFAULT_TARGET);
        controls.update();
    }
    fitCamera();

    controls.addEventListener('start', function () { userInteracted = true; });

    function onResize() {
        const w = window.innerWidth || 360;
        const h = window.innerHeight || 640;
        if (w > 0 && h > 0) {
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
            if (!userInteracted) fitCamera();
        }
    }
    window.addEventListener('resize', onResize);
    setTimeout(onResize, 150);
    setTimeout(onResize, 500);

    // ── UI ──
    let beatOn = true;
    let tween = null;

    function makeTween(camPos, target) {
        tween = {
            fromPos: camera.position.clone(),
            toPos: camPos.clone(),
            fromTarget: controls.target.clone(),
            toTarget: target.clone(),
            t: 0,
            dur: 0.95
        };
    }

    const panel = document.getElementById('panel');
    if (panel) {
        panel.querySelectorAll('.pill').forEach(function (btn) {
            const act = btn.getAttribute('data-action');
            if (act === 'rotate') btn.classList.add('active');
            if (act === 'beat') btn.classList.add('active');
            if (act === 'fireworks') btn.classList.add('active');
            btn.addEventListener('click', function () {
                if (act === 'rotate') {
                    controls.autoRotate = !controls.autoRotate;
                    btn.classList.toggle('active', controls.autoRotate);
                } else if (act === 'beat') {
                    beatOn = !beatOn;
                    btn.classList.toggle('active', beatOn);
                } else if (act === 'fireworks') {
                    fireworksOn = !fireworksOn;
                    btn.classList.toggle('active', fireworksOn);
                    if (fireworksOn) { fwTimer = 0; spawnBurst(); }
                } else if (act === 'reset') {
                    userInteracted = false;
                    const w = window.innerWidth || 360;
                    const h = window.innerHeight || 640;
                    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
                    const dist = Math.max(5.2 / (2 * t * (w / h)), 4.6 / (2 * t), 6.2);
                    makeTween(new THREE.Vector3(0, 0.5, dist), DEFAULT_TARGET);
                }
            });
        });
    }

    // ── Loop ──
    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        const dt = Math.min(clock.getDelta ? 0.033 : 0.033, 0.05);

        if (tween) {
            tween.t += 1 / 60 / tween.dur;
            const k = Math.min(1, tween.t);
            const e = 1 - Math.pow(1 - k, 3);
            camera.position.lerpVectors(tween.fromPos, tween.toPos, e);
            controls.target.lerpVectors(tween.fromTarget, tween.toTarget, e);
            if (k >= 1) tween = null;
        }

        // heartbeat
        const a = Math.pow(Math.max(0, Math.sin(t * 2.3)), 7);
        const b = Math.pow(Math.max(0, Math.sin(t * 2.3 - 0.85)), 7);
        const pulse = beatOn ? 1 + 0.075 * (a + 0.55 * b) : 1;
        heartGroup.scale.setScalar(pulse);
        heartGroup.rotation.y = Math.sin(t * 0.42) * 0.26;
        heartGroup.position.y = 0.1 + Math.sin(t * 1.1) * 0.06;

        // halo + ring
        halo.material.opacity = (0.72 + Math.sin(t * 1.7) * 0.10) * (beatOn ? 1 : 0.88);
        halo.scale.setScalar(8.5 + Math.sin(t * 1.7) * 0.5);
        ring.rotation.z += 0.0024;
        ring.material.opacity = 0.30 + Math.sin(t * 1.3) * 0.12;

        // fireworks (behind the heart)
        if (fireworksOn) {
            fwTimer -= dt;
            if (fwTimer <= 0) {
                spawnBurst();
                if (Math.random() < 0.35) spawnBurst();
                fwTimer = 0.55 + Math.random() * 0.75;
            }
        }
        for (let i = bursts.length - 1; i >= 0; i--) {
            const bt = bursts[i];
            bt.life += dt;
            const arr = bt.pts.geometry.attributes.position.array;
            for (let j = 0; j < bt.vel.length; j++) {
                const v = bt.vel[j];
                arr[j * 3] += v.x;
                arr[j * 3 + 1] += v.y;
                arr[j * 3 + 2] += v.z;
                v.y -= bt.gravity;
                v.multiplyScalar(bt.drag);
            }
            bt.pts.geometry.attributes.position.needsUpdate = true;
            const k = bt.life / bt.max;
            let op = Math.max(0, 1 - k * k);
            if (bt.twinkle && k > 0.45) {
                op *= 0.55 + Math.abs(Math.sin(bt.life * 26)) * 0.45;
            }
            bt.pts.material.opacity = op;
            bt.pts.material.size = 0.30 * (1 - k * 0.45);

            // flash fades fast
            const fk = Math.min(1, bt.life / 0.28);
            bt.flash.material.opacity = Math.max(0, 0.95 * (1 - fk));
            bt.flash.scale.setScalar(2.4 + fk * 2.2);

            if (bt.life >= bt.max) {
                fwGroup.remove(bt.pts);
                fwGroup.remove(bt.flash);
                bt.pts.geometry.dispose();
                bt.pts.material.dispose();
                bt.flash.material.dispose();
                bursts.splice(i, 1);
            }
        }

        starField.rotation.y = t * 0.006;

        controls.update();
        renderer.render(scene, camera);
    }
    animate();
}

// ── Letter toggle ──
function initLetterUI() {
    const letter = document.getElementById('letter');
    const toggle = document.getElementById('letterToggle');
    if (!letter || !toggle) return;
    toggle.addEventListener('click', function () {
        letter.classList.toggle('collapsed');
        const isCollapsed = letter.classList.contains('collapsed');
        const span = toggle.querySelector('span');
        if (span) span.textContent = isCollapsed ? 'Open' : 'Letter';
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
        initLetterUI();
        startThreeApp();
    });
} else {
    initLetterUI();
    startThreeApp();
}
