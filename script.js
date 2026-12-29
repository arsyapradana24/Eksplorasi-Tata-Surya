// Deteksi perangkat mobile untuk menyesuaikan beban GPU
const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth <= 768;
const MAX_DPR = isMobile ? 1.5 : 2;
let maxTextureSize = isMobile ? 1024 : 2048;

// Three.js Main Scene Setup
let scene, camera, renderer;
let planets = [];
let sun;
let isPlaying = true;
let speedMultiplier = 1;
let scaleMultiplier = 5;
let followPlanet = null;
let cameraOffset = { x: 0, y: 50, z: 100 };
let planetLabels = [];
let asteroidBelt = null;
let isMainContextLost = false;
let mainRafId = null;

// Cache gambar yang sudah diperkecil (di-load 1x untuk semua scene)
const imageCache = new Map();
const mainTextures = new Map();
const previewTextures = new Map();

// Satu WebGLRenderer bersama untuk semua kartu planet & modal (hemat WebGL context)
const sharedPreview = {
    renderer: null,
    contextLost: false,
    scenes: {},
    cards: [],
    modal: { active: false, canvas: null, ctx: null, key: null },
    observer: null,
    rafId: null,
    dpr: Math.min(window.devicePixelRatio || 1, MAX_DPR)
};

// Konfigurasi ukuran pratinjau tiap planet (kartu & modal)
const planetPreviewConfigs = {
    sun: { id: 'sun-canvas', radius: 50, hasRings: false, cardZ: 150, modalZ: 129 },
    mercury: { id: 'mercury-canvas', radius: 30, hasRings: false, cardZ: 150, modalZ: 90 },
    venus: { id: 'venus-canvas', radius: 35, hasRings: false, cardZ: 150, modalZ: 105 },
    earth: { id: 'earth-canvas', radius: 35, hasRings: false, cardZ: 150, modalZ: 105 },
    mars: { id: 'mars-canvas', radius: 32, hasRings: false, cardZ: 150, modalZ: 96 },
    jupiter: { id: 'jupiter-canvas', radius: 45, hasRings: false, cardZ: 150, modalZ: 125 },
    saturn: { id: 'saturn-canvas', radius: 40, hasRings: true, cardZ: 150, modalZ: 120 },
    uranus: { id: 'uranus-canvas', radius: 36, hasRings: false, cardZ: 150, modalZ: 108 },
    neptune: { id: 'neptune-canvas', radius: 36, hasRings: false, cardZ: 150, modalZ: 108 }
};

// Planet Data
const planetData = {
    sun: {
        name: 'Matahari',
        radius: 20,
        color: 0xe0a830,
        distance: 0,
        speed: 0,
        texture: 'assets/8k_sun.jpg',
        description: 'Matahari adalah bintang di pusat Tata Surya kita. Massanya mencakup 99.86% dari total massa tata surya.',
        facts: [
            'Diameter: 1,392,700 km',
            'Suhu Permukaan: 5,500°C',
            'Suhu Inti: 15 juta°C',
            'Usia: 4.6 miliar tahun',
            'Komposisi: 73% Hidrogen, 25% Helium'
        ]
    },
    mercury: {
        name: 'Merkurius',
        radius: 2.4,
        color: 0x8C7853,
        distance: 40,
        speed: 0.47,
        orbitSpeed: 4.74,
        texture: 'assets/8k_mercury.jpg',
        description: 'Merkurius adalah planet terkecil dan terdekat dengan Matahari. Memiliki permukaan yang penuh kawah seperti Bulan.',
        facts: [
            'Diameter: 4,879 km',
            'Jarak dari Matahari: 57.9 juta km',
            'Periode Orbit: 88 hari',
            'Periode Rotasi: 59 hari',
            'Tidak memiliki atmosfer yang signifikan'
        ]
    },
    venus: {
        name: 'Venus',
        radius: 3.8,
        color: 0xd4a574,
        distance: 60,
        speed: 0.35,
        orbitSpeed: 3.50,
        texture: 'assets/4k_venus_atmosphere.jpg',
        description: 'Venus adalah planet terpanas di tata surya karena efek rumah kaca ekstrem. Sering disebut "Bintang Kejora".',
        facts: [
            'Diameter: 12,104 km',
            'Jarak dari Matahari: 108.2 juta km',
            'Periode Orbit: 225 hari',
            'Suhu Permukaan: 465°C',
            'Rotasi retrograde (berputar terbalik)'
        ]
    },
    earth: {
        name: 'Bumi',
        radius: 4,
        color: 0x5b8db8,
        distance: 85,
        speed: 0.30,
        orbitSpeed: 2.98,
        texture: 'assets/8k_earth_daymap.jpg',
        description: 'Bumi adalah planet ketiga dari Matahari dan satu-satunya planet yang diketahui memiliki kehidupan.',
        facts: [
            'Diameter: 12,742 km',
            'Jarak dari Matahari: 149.6 juta km (1 AU)',
            'Periode Orbit: 365.25 hari',
            'Periode Rotasi: 24 jam',
            '71% permukaan tertutup air'
        ]
    },
    mars: {
        name: 'Mars',
        radius: 3.2,
        color: 0xc1704c,
        distance: 110,
        speed: 0.24,
        orbitSpeed: 2.41,
        texture: 'assets/8k_mars.jpg',
        description: 'Mars dikenal sebagai "Planet Merah" karena oksida besi di permukaannya. Target utama eksplorasi ruang angkasa.',
        facts: [
            'Diameter: 6,779 km',
            'Jarak dari Matahari: 227.9 juta km',
            'Periode Orbit: 687 hari',
            'Memiliki gunung tertinggi: Olympus Mons (21 km)',
            'Memiliki 2 bulan: Phobos dan Deimos'
        ]
    },
    jupiter: {
        name: 'Jupiter',
        radius: 11,
        color: 0xc9a885,
        distance: 160,
        speed: 0.13,
        orbitSpeed: 1.31,
        texture: 'assets/8k_jupiter.jpg',
        description: 'Jupiter adalah planet terbesar di tata surya. Badai besar "Great Red Spot" telah berlangsung selama 300+ tahun.',
        facts: [
            'Diameter: 139,820 km',
            'Jarak dari Matahari: 778.5 juta km',
            'Periode Orbit: 11.86 tahun',
            'Memiliki 79+ bulan',
            'Sebagian besar terdiri dari gas Hidrogen dan Helium'
        ]
    },
    saturn: {
        name: 'Saturnus',
        radius: 9.5,
        color: 0xd4c09f,
        distance: 200,
        speed: 0.09,
        orbitSpeed: 0.97,
        hasRings: true,
        texture: 'assets/8k_saturn.jpg',
        description: 'Saturnus terkenal dengan sistem cincinnya yang spektakuler, terdiri dari miliaran partikel es dan batu.',
        facts: [
            'Diameter: 116,460 km',
            'Jarak dari Matahari: 1.4 miliar km',
            'Periode Orbit: 29.46 tahun',
            'Memiliki 82+ bulan',
            'Cincin terbuat dari es dan batu'
        ]
    },
    uranus: {
        name: 'Uranus',
        radius: 6.5,
        color: 0x72b4c8,
        distance: 240,
        speed: 0.07,
        orbitSpeed: 0.68,
        texture: 'assets/2k_uranus.jpg',
        description: 'Uranus berotasi miring hampir 98 derajat, seolah-olah berguling mengelilingi Matahari.',
        facts: [
            'Diameter: 50,724 km',
            'Jarak dari Matahari: 2.9 miliar km',
            'Periode Orbit: 84 tahun',
            'Sumbu rotasi miring 98°',
            'Atmosfer mengandung metana yang memberi warna biru'
        ]
    },
    neptune: {
        name: 'Neptunus',
        radius: 6.2,
        color: 0x5b7ba8,
        distance: 280,
        speed: 0.05,
        orbitSpeed: 0.54,
        texture: 'assets/2k_neptune.jpg',
        description: 'Neptunus adalah planet terjauh dari Matahari. Memiliki angin terkuat di tata surya dengan kecepatan 2,100 km/jam.',
        facts: [
            'Diameter: 49,244 km',
            'Jarak dari Matahari: 4.5 miliar km',
            'Periode Orbit: 164.8 tahun',
            'Angin tercepat di tata surya',
            'Ditemukan melalui perhitungan matematika'
        ]
    }
};

// Muat gambar 1x lalu perkecil otomatis agar aman untuk VRAM GPU HP
function loadOptimizedImage(path, callback) {
    const existing = imageCache.get(path);
    if (existing) {
        if (existing.status === 'loaded') {
            callback(existing.source);
        } else if (existing.status === 'loading') {
            existing.callbacks.push(callback);
        }
        return;
    }

    const entry = { status: 'loading', source: null, callbacks: [callback] };
    imageCache.set(path, entry);

    const img = new Image();
    img.onload = () => {
        try {
            let width = img.naturalWidth || img.width;
            let height = img.naturalHeight || img.height;
            const longest = Math.max(width, height);

            if (longest > maxTextureSize) {
                const ratio = maxTextureSize / longest;
                width = Math.max(1, Math.round(width * ratio));
                height = Math.max(1, Math.round(height * ratio));
            }

            const offCanvas = document.createElement('canvas');
            offCanvas.width = width;
            offCanvas.height = height;
            const ctx = offCanvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);

            entry.source = offCanvas;
            entry.status = 'loaded';
            entry.callbacks.forEach(cb => cb(offCanvas));
            entry.callbacks = [];
        } catch (err) {
            console.warn('Gagal memproses tekstur:', path, err);
            entry.status = 'error';
            entry.callbacks = [];
        }
    };

    img.onerror = () => {
        console.warn('Gagal memuat tekstur:', path);
        entry.status = 'error';
        entry.callbacks = [];
    };

    img.src = path;
}

// Ambil/buat CanvasTexture yang di-cache per WebGL context
function applyTextureToMaterial(path, cacheMap, onReady) {
    if (!path) return;
    if (cacheMap.has(path)) {
        onReady(cacheMap.get(path));
        return;
    }

    loadOptimizedImage(path, (sourceCanvas) => {
        let texture = cacheMap.get(path);
        if (!texture) {
            texture = new THREE.CanvasTexture(sourceCanvas);
            cacheMap.set(path, texture);
        }
        onReady(texture);
    });
}

// Initialize Main Three.js Scene
function initThreeJS() {
    const container = document.getElementById('canvas-container');
    if (!container) return;

    const width = container.clientWidth || window.innerWidth || 300;
    const height = container.clientHeight || window.innerHeight || 300;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a1929);

    camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 2000);
    camera.position.set(0, 150, 300);
    camera.lookAt(0, 0, 0);

    try {
        renderer = new THREE.WebGLRenderer({
            antialias: !isMobile,
            alpha: true,
            powerPreference: 'default'
        });
    } catch (err) {
        console.error('WebGL tidak tersedia di perangkat ini:', err);
        return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));
    container.appendChild(renderer.domElement);

    // Batasi ukuran tekstur sesuai kemampuan hardware GPU
    if (renderer.capabilities && renderer.capabilities.maxTextureSize) {
        maxTextureSize = Math.min(renderer.capabilities.maxTextureSize, isMobile ? 1024 : 2048);
    }

    // Tangani WebGL context lost & restored
    renderer.domElement.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        isMainContextLost = true;
        if (mainRafId) {
            cancelAnimationFrame(mainRafId);
            mainRafId = null;
        }
        console.warn('WebGL context utama terputus.');
    });

    renderer.domElement.addEventListener('webglcontextrestored', () => {
        isMainContextLost = false;
        startMainLoop();
    });

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xffffff, 2, 1000);
    pointLight.position.set(0, 0, 0);
    scene.add(pointLight);

    addStars();
    createSun();
    createPlanets();
    createOrbitLines();
    createAsteroidBelt();
    createPlanetLabels();

    startMainLoop();

    window.addEventListener('resize', onWindowResize, false);
    addMouseInteraction();
}

function addStars() {
    const starsGeometry = new THREE.BufferGeometry();
    const starsMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 1,
        transparent: true,
        opacity: 0.8
    });

    const starCount = isMobile ? 1500 : 5000;
    const starsVertices = [];
    for (let i = 0; i < starCount; i++) {
        const x = (Math.random() - 0.5) * 2000;
        const y = (Math.random() - 0.5) * 2000;
        const z = (Math.random() - 0.5) * 2000;
        starsVertices.push(x, y, z);
    }

    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);
}

function createSun() {
    const segments = isMobile ? 24 : 32;
    const geometry = new THREE.SphereGeometry(planetData.sun.radius, segments, segments);

    // Pakai warna fallback dulu agar langsung muncul sambil tekstur dimuat
    const material = new THREE.MeshBasicMaterial({
        color: planetData.sun.color
    });

    sun = new THREE.Mesh(geometry, material);
    sun.userData = { name: 'sun', data: planetData.sun };
    scene.add(sun);

    applyTextureToMaterial(planetData.sun.texture, mainTextures, (texture) => {
        material.map = texture;
        material.color.setHex(0xffffff);
        material.needsUpdate = true;
    });

    // Glow matahari
    const glowGeometry = new THREE.SphereGeometry(planetData.sun.radius * 1.2, segments, segments);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0xe0a830,
        transparent: true,
        opacity: 0.2
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    sun.add(glow);
}

function createPlanets() {
    const sphereSegments = isMobile ? 24 : 32;
    const ringSegments = isMobile ? 48 : 64;

    Object.keys(planetData).forEach(key => {
        if (key === 'sun') return;

        const data = planetData[key];
        const geometry = new THREE.SphereGeometry(data.radius, sphereSegments, sphereSegments);
        const material = new THREE.MeshStandardMaterial({
            color: data.color,
            roughness: 0.8,
            metalness: 0.2
        });

        const planet = new THREE.Mesh(geometry, material);
        planet.userData = {
            name: key,
            data: data,
            angle: Math.random() * Math.PI * 2,
            distance: data.distance
        };

        scene.add(planet);
        planets.push(planet);

        if (data.texture) {
            applyTextureToMaterial(data.texture, mainTextures, (texture) => {
                material.map = texture;
                material.color.setHex(0xffffff);
                material.needsUpdate = true;
            });
        }

        // Cincin Saturnus
        if (data.hasRings) {
            const ringGeometry = new THREE.RingGeometry(data.radius * 1.5, data.radius * 2.5, ringSegments);
            const ringMaterial = new THREE.MeshBasicMaterial({
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.8,
                visible: false
            });
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.rotation.x = Math.PI / 2;
            planet.add(ring);

            applyTextureToMaterial(data.ringTexture || 'assets/8k_saturn_ring_alpha.png', mainTextures, (texture) => {
                ringMaterial.map = texture;
                ringMaterial.visible = true;
                ringMaterial.needsUpdate = true;
            });
        }
    });
}

function createOrbitLines() {
    planets.forEach(planet => {
        const curve = new THREE.EllipseCurve(
            0, 0,
            planet.userData.distance, planet.userData.distance,
            0, 2 * Math.PI,
            false,
            0
        );

        const points = curve.getPoints(isMobile ? 64 : 100);
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.2
        });

        const orbit = new THREE.Line(geometry, material);
        orbit.rotation.x = Math.PI / 2;
        orbit.userData.isOrbit = true;
        scene.add(orbit);
    });
}

function createAsteroidBelt() {
    const asteroidCount = isMobile ? 400 : 1000;
    const innerRadius = 130;
    const outerRadius = 150;

    const geometry = new THREE.BufferGeometry();
    const positions = [];

    for (let i = 0; i < asteroidCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = innerRadius + Math.random() * (outerRadius - innerRadius);
        const height = (Math.random() - 0.5) * 10;

        positions.push(Math.cos(angle) * radius, height, Math.sin(angle) * radius);
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
        color: 0x8C7853,
        size: 0.5,
        transparent: true,
        opacity: 0.6
    });

    asteroidBelt = new THREE.Points(geometry, material);
    asteroidBelt.userData.isAsteroidBelt = true;
    scene.add(asteroidBelt);
}

function createPlanetLabels() {
    const labelData = [
        { name: 'Matahari', object: sun },
        ...planets.map(p => ({ name: p.userData.data.name, object: p }))
    ];

    labelData.forEach(data => {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 256;
        canvas.height = 64;

        context.fillStyle = 'rgba(27, 38, 59, 0.8)';
        context.fillRect(0, 0, canvas.width, canvas.height);

        context.font = 'Bold 24px Inter, Arial';
        context.fillStyle = '#e0e1dd';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(data.name, canvas.width / 2, canvas.height / 2);

        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.SpriteMaterial({
            map: texture,
            transparent: true,
            opacity: 0.9
        });

        const sprite = new THREE.Sprite(material);
        sprite.scale.set(20, 5, 1);
        sprite.userData.isLabel = true;
        sprite.userData.target = data.object;

        planetLabels.push(sprite);
        scene.add(sprite);
    });
}

function startMainLoop() {
    if (mainRafId || isMainContextLost || !renderer) return;
    animate();
}

function animate() {
    if (isMainContextLost || !renderer) {
        mainRafId = null;
        return;
    }

    mainRafId = requestAnimationFrame(animate);

    if (isPlaying) {
        if (sun) sun.rotation.y += 0.002;

        planets.forEach(planet => {
            planet.userData.angle += planet.userData.data.speed * speedMultiplier * 0.02;

            const x = Math.cos(planet.userData.angle) * planet.userData.distance;
            const z = Math.sin(planet.userData.angle) * planet.userData.distance;

            planet.position.set(x, 0, z);
            planet.rotation.y += 0.02;
        });

        if (asteroidBelt) {
            asteroidBelt.rotation.y += 0.0005;
        }
    }

    planetLabels.forEach(label => {
        const target = label.userData.target;
        if (target) {
            label.position.copy(target.position);
            label.position.y += target === sun ? 30 : (target.userData.data.radius * 3 + 10);
        }
    });

    if (followPlanet) {
        const targetPos = followPlanet.position.clone();

        if (followPlanet === sun) {
            camera.position.set(cameraOffset.x, cameraOffset.y, cameraOffset.z);
            camera.lookAt(sun.position);
        } else {
            const angle = followPlanet.userData.angle;
            camera.position.x = targetPos.x + Math.cos(angle - Math.PI / 4) * cameraOffset.z;
            camera.position.y = cameraOffset.y;
            camera.position.z = targetPos.z + Math.sin(angle - Math.PI / 4) * cameraOffset.z;
            camera.lookAt(targetPos);
        }
    }

    renderer.render(scene, camera);
}

function onWindowResize() {
    const container = document.getElementById('canvas-container');
    if (!container || !camera || !renderer) return;

    const width = container.clientWidth || window.innerWidth || 300;
    const height = container.clientHeight || window.innerHeight || 300;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));
    renderer.setSize(width, height);
}

// Interaksi mouse & sentuh (pinch zoom di HP)
function addMouseInteraction() {
    if (!renderer) return;

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    renderer.domElement.addEventListener('click', (event) => {
        if (!sun) return;
        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects([sun, ...planets]);

        if (intersects.length > 0) {
            const object = intersects[0].object;
            if (object.userData.name) {
                showPlanetInfo(object.userData.name);
                const selectEl = document.getElementById('planet-select');
                if (selectEl) selectEl.value = object.userData.name;
            }
        }
    });

    // Zoom dengan scroll mouse (laptop)
    renderer.domElement.addEventListener('wheel', (event) => {
        event.preventDefault();
        const delta = event.deltaY;

        if (followPlanet) {
            cameraOffset.z = Math.max(20, Math.min(200, cameraOffset.z + delta * 0.05));
        } else {
            camera.position.z = Math.max(100, Math.min(500, camera.position.z + delta * 0.1));
        }
    }, { passive: false });

    // Zoom dengan cubit 2 jari (HP)
    let initialPinchDistance = null;
    let initialCameraZ = null;
    let initialOffsetZ = null;

    function getPinchDistance(touches) {
        const dx = touches[0].clientX - touches[1].clientX;
        const dy = touches[0].clientY - touches[1].clientY;
        return Math.hypot(dx, dy);
    }

    renderer.domElement.addEventListener('touchstart', (event) => {
        if (event.touches.length === 2) {
            initialPinchDistance = getPinchDistance(event.touches);
            initialCameraZ = camera.position.z;
            initialOffsetZ = cameraOffset.z;
        }
    }, { passive: true });

    renderer.domElement.addEventListener('touchmove', (event) => {
        if (event.touches.length === 2 && initialPinchDistance !== null) {
            event.preventDefault();
            const delta = initialPinchDistance - getPinchDistance(event.touches);
            if (followPlanet) {
                cameraOffset.z = Math.max(20, Math.min(200, initialOffsetZ + delta * 0.4));
            } else {
                camera.position.z = Math.max(100, Math.min(500, initialCameraZ + delta * 0.8));
            }
        }
    }, { passive: false });

    renderer.domElement.addEventListener('touchend', (event) => {
        if (event.touches.length < 2) {
            initialPinchDistance = null;
        }
    }, { passive: true });
}

function showPlanetInfo(planetKey) {
    const data = planetData[planetKey];
    const infoPanel = document.getElementById('planet-info');
    if (!data || !infoPanel) return;

    infoPanel.innerHTML = `
        <h3>${data.name}</h3>
        <p class="planet-description">${data.description}</p>
        <div class="planet-facts">
            <h4>Fakta Menarik:</h4>
            <ul>
                ${data.facts.map(fact => `<li>${fact}</li>`).join('')}
            </ul>
        </div>
    `;

    if (planetKey === 'sun') {
        followPlanet = sun;
        cameraOffset = { x: 0, y: 80, z: 150 };
    } else {
        const planet = planets.find(p => p.userData.name === planetKey);
        if (planet) {
            followPlanet = planet;
            cameraOffset = { x: 0, y: 30, z: planet.userData.data.radius * 8 };
        }
    }
}

// ========================================================
// Sistem Pratinjau Bersama (1 WebGLRenderer untuk 9 Kartu + Modal)
// ========================================================
function initSharedPreviewRenderer() {
    if (sharedPreview.renderer) return true;

    const offscreenSize = Math.round(250 * sharedPreview.dpr);
    try {
        const previewRenderer = new THREE.WebGLRenderer({
            antialias: !isMobile,
            alpha: true,
            powerPreference: 'default'
        });
        previewRenderer.setPixelRatio(1);
        previewRenderer.setSize(offscreenSize, offscreenSize);
        previewRenderer.setClearColor(0x000000, 0);

        previewRenderer.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            sharedPreview.contextLost = true;
            if (sharedPreview.rafId) {
                cancelAnimationFrame(sharedPreview.rafId);
                sharedPreview.rafId = null;
            }
        });

        previewRenderer.domElement.addEventListener('webglcontextrestored', () => {
            sharedPreview.contextLost = false;
            ensurePreviewLoop();
        });

        sharedPreview.renderer = previewRenderer;
        return true;
    } catch (err) {
        console.warn('Pratinjau 3D tidak dapat diinisialisasi:', err);
        return false;
    }
}

function getOrCreatePreviewEntry(planetKey) {
    if (sharedPreview.scenes[planetKey]) {
        return sharedPreview.scenes[planetKey];
    }

    const config = planetPreviewConfigs[planetKey];
    const info = planetData[planetKey];
    if (!config || !info) return null;

    const previewScene = new THREE.Scene();
    const previewCamera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
    previewCamera.position.z = config.cardZ;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    previewScene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xffffff, 1.2, 500);
    pointLight.position.set(50, 50, 100);
    previewScene.add(pointLight);

    const segments = isMobile ? 24 : 32;
    const geometry = new THREE.SphereGeometry(config.radius, segments, segments);

    let material;
    if (planetKey === 'sun') {
        material = new THREE.MeshStandardMaterial({
            color: info.color,
            emissive: 0xe0a830,
            emissiveIntensity: 0.4
        });
    } else {
        material = new THREE.MeshStandardMaterial({
            color: info.color,
            roughness: 0.8,
            metalness: 0.2
        });
    }

    const planet = new THREE.Mesh(geometry, material);
    previewScene.add(planet);

    if (info.texture) {
        applyTextureToMaterial(info.texture, previewTextures, (texture) => {
            material.map = texture;
            material.color.setHex(0xffffff);
            if (planetKey === 'sun') {
                material.emissiveMap = texture;
            }
            material.needsUpdate = true;
        });
    }

    if (config.hasRings) {
        const ringSegments = isMobile ? 48 : 64;
        const ringGeometry = new THREE.RingGeometry(config.radius * 1.4, config.radius * 2.2, ringSegments);
        const ringMaterial = new THREE.MeshBasicMaterial({
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.8,
            visible: false
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = Math.PI / 2.5;
        planet.add(ring);

        applyTextureToMaterial(info.ringTexture || 'assets/8k_saturn_ring_alpha.png', previewTextures, (texture) => {
            ringMaterial.map = texture;
            ringMaterial.visible = true;
            ringMaterial.needsUpdate = true;
        });
    }

    const entry = {
        scene: previewScene,
        camera: previewCamera,
        planet: planet,
        cardZ: config.cardZ,
        modalZ: config.modalZ
    };
    sharedPreview.scenes[planetKey] = entry;
    return entry;
}

function create2DPreviewCanvas(container, cssSize) {
    container.innerHTML = '';
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(cssSize * sharedPreview.dpr);
    canvas.height = Math.round(cssSize * sharedPreview.dpr);
    canvas.style.width = `${cssSize}px`;
    canvas.style.height = `${cssSize}px`;
    container.appendChild(canvas);
    return { canvas, ctx: canvas.getContext('2d') };
}

function renderPreviewToCanvas(planetKey, targetCanvas, targetCtx, isModal, rotatedKeys) {
    const entry = getOrCreatePreviewEntry(planetKey);
    if (!entry || !sharedPreview.renderer) return;

    if (!rotatedKeys.has(planetKey)) {
        entry.planet.rotation.y += 0.005;
        rotatedKeys.add(planetKey);
    }

    entry.camera.position.z = isModal ? entry.modalZ : entry.cardZ;
    sharedPreview.renderer.render(entry.scene, entry.camera);

    targetCtx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
    targetCtx.drawImage(sharedPreview.renderer.domElement, 0, 0, targetCanvas.width, targetCanvas.height);
}

function ensurePreviewLoop() {
    if (sharedPreview.rafId || sharedPreview.contextLost || !sharedPreview.renderer) return;
    const hasWork = sharedPreview.modal.active || sharedPreview.cards.some(c => c.isVisible);
    if (hasWork) {
        sharedPreview.rafId = requestAnimationFrame(animatePreviews);
    }
}

function animatePreviews() {
    sharedPreview.rafId = null;
    if (sharedPreview.contextLost || !sharedPreview.renderer) return;

    const rotatedKeys = new Set();
    let didWork = false;

    if (sharedPreview.modal.active && sharedPreview.modal.canvas && sharedPreview.modal.ctx) {
        renderPreviewToCanvas(
            sharedPreview.modal.key,
            sharedPreview.modal.canvas,
            sharedPreview.modal.ctx,
            true,
            rotatedKeys
        );
        didWork = true;
    }

    sharedPreview.cards.forEach(card => {
        if (card.isVisible) {
            renderPreviewToCanvas(card.key, card.canvas, card.ctx, false, rotatedKeys);
            didWork = true;
        }
    });

    if (didWork) {
        sharedPreview.rafId = requestAnimationFrame(animatePreviews);
    }
}

// Initialize 3D Planet Cards (pakai canvas 2D ringan + 1 WebGL context bersama)
function initPlanetCards() {
    if (!initSharedPreviewRenderer()) return;

    const keys = Object.keys(planetPreviewConfigs);
    keys.forEach(key => {
        const config = planetPreviewConfigs[key];
        const container = document.getElementById(config.id);
        if (!container) return;

        const { canvas, ctx } = create2DPreviewCanvas(container, 180);
        sharedPreview.cards.push({
            container,
            canvas,
            ctx,
            key,
            isVisible: !('IntersectionObserver' in window)
        });
    });

    // Hanya render kartu planet yang sedang terlihat di layar
    if ('IntersectionObserver' in window) {
        sharedPreview.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                const card = sharedPreview.cards.find(c => c.container === entry.target);
                if (card) {
                    card.isVisible = entry.isIntersecting;
                }
            });
            ensurePreviewLoop();
        }, { rootMargin: '100px' });

        sharedPreview.cards.forEach(card => {
            sharedPreview.observer.observe(card.container);
        });
    } else {
        ensurePreviewLoop();
    }
}

// Planet detail modal
function showPlanetDetail(planetKey) {
    const data = planetData[planetKey];
    const modal = document.getElementById('planet-modal');
    const modalBody = document.getElementById('modal-body');
    if (!data || !modal || !modalBody) return;

    modalBody.innerHTML = `
        <div class="planet-detail">
            <div class="modal-planet-visual" id="modal-planet-canvas"></div>
            <h2>${data.name}</h2>
            <p class="planet-description" style="font-size: 1.1rem; margin: 1.5rem 0; color: var(--text-secondary);">${data.description}</p>
            
            <div class="planet-facts" style="margin-top: 2rem;">
                <h3 style="color: var(--accent-color); margin-bottom: 1rem;">Fakta Detail:</h3>
                <ul style="list-style: none; padding: 0;">
                    ${data.facts.map(fact => `
                        <li style="padding: 0.75rem; margin: 0.5rem 0; background: rgba(255, 255, 255, 0.05); border-radius: 10px; border-left: 3px solid var(--accent-color);">
                            ${fact}
                        </li>
                    `).join('')}
                </ul>
            </div>
        </div>
    `;

    modal.style.display = 'block';
    createModalPlanet(planetKey);
}

function createModalPlanet(planetKey) {
    const container = document.getElementById('modal-planet-canvas');
    if (!container || !initSharedPreviewRenderer()) return;

    const { canvas, ctx } = create2DPreviewCanvas(container, 250);
    sharedPreview.modal.active = true;
    sharedPreview.modal.canvas = canvas;
    sharedPreview.modal.ctx = ctx;
    sharedPreview.modal.key = planetKey;

    ensurePreviewLoop();
}

function closeModal() {
    const modal = document.getElementById('planet-modal');
    if (modal) modal.style.display = 'none';

    sharedPreview.modal.active = false;
    sharedPreview.modal.canvas = null;
    sharedPreview.modal.ctx = null;
    sharedPreview.modal.key = null;
}

window.addEventListener('click', (event) => {
    const modal = document.getElementById('planet-modal');
    if (event.target === modal) {
        closeModal();
    }
});

// Control handlers
function initControlHandlers() {
    const speedControl = document.getElementById('speed-control');
    if (speedControl) {
        speedControl.addEventListener('input', (e) => {
            speedMultiplier = parseFloat(e.target.value);
            const speedValue = document.getElementById('speed-value');
            if (speedValue) speedValue.textContent = speedMultiplier.toFixed(1) + 'x';
        });
    }

    const scaleControl = document.getElementById('scale-control');
    if (scaleControl) {
        scaleControl.addEventListener('input', (e) => {
            scaleMultiplier = parseFloat(e.target.value);
            const scaleValue = document.getElementById('scale-value');
            if (scaleValue) scaleValue.textContent = scaleMultiplier.toFixed(1) + 'x';

            planets.forEach(planet => {
                planet.scale.set(scaleMultiplier / 5, scaleMultiplier / 5, scaleMultiplier / 5);
            });
        });
    }

    const playPauseBtn = document.getElementById('play-pause');
    if (playPauseBtn) {
        playPauseBtn.addEventListener('click', (e) => {
            isPlaying = !isPlaying;
            const button = e.currentTarget;

            if (isPlaying) {
                button.innerHTML = `
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M5 3v14l11-7z"/>
                    </svg>
                    Jeda
                `;
            } else {
                button.innerHTML = `
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M6 4h3v12H6zM11 4h3v12h-3z"/>
                    </svg>
                    Main
                `;
            }
        });
    }

    const resetViewBtn = document.getElementById('reset-view');
    if (resetViewBtn) {
        resetViewBtn.addEventListener('click', () => {
            followPlanet = null;
            if (camera) {
                camera.position.set(0, 150, 300);
                camera.lookAt(0, 0, 0);
            }

            const infoPanel = document.getElementById('planet-info');
            if (infoPanel) {
                infoPanel.innerHTML = `
                    <h3>Informasi Planet</h3>
                    <p class="info-hint">Klik planet untuk melihat informasi detail</p>
                `;
            }
        });
    }

    const planetSelect = document.getElementById('planet-select');
    if (planetSelect) {
        planetSelect.addEventListener('change', (e) => {
            const planetKey = e.target.value;

            if (planetKey === 'overview') {
                followPlanet = null;
                if (camera) {
                    camera.position.set(0, 150, 300);
                    camera.lookAt(0, 0, 0);
                }

                const infoPanel = document.getElementById('planet-info');
                if (infoPanel) {
                    infoPanel.innerHTML = `
                        <h3>Informasi Planet</h3>
                        <p class="info-hint">Klik planet untuk melihat informasi detail</p>
                    `;
                }
            } else {
                showPlanetInfo(planetKey);
            }
        });
    }

    const showOrbits = document.getElementById('show-orbits');
    if (showOrbits) {
        showOrbits.addEventListener('change', (e) => {
            if (!scene) return;
            scene.children.forEach(child => {
                if (child.userData.isOrbit) {
                    child.visible = e.target.checked;
                }
            });
        });
    }

    const showLabels = document.getElementById('show-labels');
    if (showLabels) {
        showLabels.addEventListener('change', (e) => {
            planetLabels.forEach(label => {
                label.visible = e.target.checked;
            });
        });
    }

    const showStars = document.getElementById('show-stars');
    if (showStars) {
        showStars.addEventListener('change', (e) => {
            if (!scene) return;
            scene.children.forEach(child => {
                if (child.type === 'Points') {
                    child.visible = e.target.checked;
                }
            });
        });
    }
}

// Smooth scroll function
function scrollToSimulation() {
    const sim = document.getElementById('simulation');
    if (sim) sim.scrollIntoView({ behavior: 'smooth' });
}

// Hamburger Menu
function initHamburgerMenu() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }
}

// Fact Card Toggle
function toggleFactCard(card) {
    card.classList.toggle('opened');
}

function closeFactCard(event, button) {
    event.stopPropagation();
    const card = button.closest('.fact-card');
    if (card) card.classList.remove('opened');
}

// Stats Counter Animation
function initStatsCounter() {
    const statsSection = document.querySelector('.stats-section');
    const statNumbers = document.querySelectorAll('.stat-number');
    let hasAnimated = false;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !hasAnimated) {
                hasAnimated = true;
                animateStats();
            }
        });
    }, {
        threshold: 0.5
    });

    if (statsSection) {
        observer.observe(statsSection);
    }

    function animateStats() {
        statNumbers.forEach(statNumber => {
            const target = parseFloat(statNumber.getAttribute('data-target'));
            const duration = 2000;
            const increment = target / (duration / 16);
            let current = 0;

            const timer = setInterval(() => {
                current += increment;

                if (current >= target) {
                    current = target;
                    clearInterval(timer);
                }

                if (target >= 100) {
                    statNumber.textContent = Math.floor(current) + '+';
                } else if (target < 10 && target % 1 !== 0) {
                    statNumber.textContent = current.toFixed(1);
                } else {
                    statNumber.textContent = Math.floor(current);
                }
            }, 16);
        });
    }
}

// Initialize when page loads
window.addEventListener('DOMContentLoaded', () => {
    initControlHandlers();
    initThreeJS();
    initPlanetCards();
    initStatsCounter();
    initHamburgerMenu();

    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const targetEl = document.querySelector(targetId);
            if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });

            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            const navMenu = document.getElementById('nav-menu');
            const hamburger = document.getElementById('hamburger');
            if (navMenu) navMenu.classList.remove('active');
            if (hamburger) hamburger.classList.remove('active');
        });
    });
});
