// Three.js Scene Setup
let scene, camera, renderer, controls;
let planets = [];
let sun;
let isPlaying = true;
let speedMultiplier = 1;
let scaleMultiplier = 5;
let followPlanet = null;
let cameraOffset = { x: 0, y: 50, z: 100 };
let planetLabels = [];
let asteroidBelt = null;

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

// Initialize Three.js Scene
function initThreeJS() {
    // Scene setup
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a1929);
    
    // Camera setup
    camera = new THREE.PerspectiveCamera(
        75,
        document.getElementById('canvas-container').clientWidth / 
        document.getElementById('canvas-container').clientHeight,
        0.1,
        2000
    );
    camera.position.set(0, 150, 300);
    camera.lookAt(0, 0, 0);
    
    // Renderer setup
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(
        document.getElementById('canvas-container').clientWidth,
        document.getElementById('canvas-container').clientHeight
    );
    renderer.setPixelRatio(window.devicePixelRatio);
    document.getElementById('canvas-container').appendChild(renderer.domElement);
    
    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambientLight);
    
    const pointLight = new THREE.PointLight(0xffffff, 2, 1000);
    pointLight.position.set(0, 0, 0);
    scene.add(pointLight);
    
    // Add stars
    addStars();
    
    // Create Sun
    createSun();
    
    // Create Planets
    createPlanets();
    
    // Add orbit lines
    createOrbitLines();
    
    // Add asteroid belt
    createAsteroidBelt();
    
    // Add planet labels
    createPlanetLabels();
    
    // Animation loop
    animate();
    
    // Handle window resize
    window.addEventListener('resize', onWindowResize, false);
    
    // Add mouse interaction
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
    
    const starsVertices = [];
    for (let i = 0; i < 5000; i++) {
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
    const geometry = new THREE.SphereGeometry(planetData.sun.radius, 32, 32);
    
    // Load sun texture
    const textureLoader = new THREE.TextureLoader();
    const sunTexture = textureLoader.load('assets/8k_sun.jpg');
    
    const material = new THREE.MeshBasicMaterial({ 
        map: sunTexture,
        emissive: planetData.sun.color,
        emissiveIntensity: 0.8
    });
    
    sun = new THREE.Mesh(geometry, material);
    sun.userData = { name: 'sun', data: planetData.sun };
    scene.add(sun);
    
    // Add sun glow
    const glowGeometry = new THREE.SphereGeometry(planetData.sun.radius * 1.2, 32, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0xe0a830,
        transparent: true,
        opacity: 0.2
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    sun.add(glow);
}

function createPlanets() {
    const textureLoader = new THREE.TextureLoader();
    
    Object.keys(planetData).forEach(key => {
        if (key === 'sun') return;
        
        const data = planetData[key];
        const geometry = new THREE.SphereGeometry(data.radius, 32, 32);
        
        let material;
        if (data.texture) {
            const texture = textureLoader.load(data.texture);
            material = new THREE.MeshStandardMaterial({ 
                map: texture,
                roughness: 0.8,
                metalness: 0.2
            });
        } else {
            material = new THREE.MeshStandardMaterial({ 
                color: data.color,
                roughness: 0.8,
                metalness: 0.2
            });
        }
        
        const planet = new THREE.Mesh(geometry, material);
        planet.userData = { 
            name: key,
            data: data,
            angle: Math.random() * Math.PI * 2,
            distance: data.distance
        };
        
        scene.add(planet);
        planets.push(planet);
        
        // Add rings for Saturn
        if (data.hasRings) {
            const ringGeometry = new THREE.RingGeometry(data.radius * 1.5, data.radius * 2.5, 64);
            const ringTexture = textureLoader.load('assets/8k_saturn_ring_alpha.png');
            const ringMaterial = new THREE.MeshBasicMaterial({
                map: ringTexture,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.8
            });
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.rotation.x = Math.PI / 2;
            planet.add(ring);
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
        
        const points = curve.getPoints(100);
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

// Create Asteroid Belt
function createAsteroidBelt() {
    const asteroidCount = 1000;
    const innerRadius = 130; // Between Mars and Jupiter
    const outerRadius = 150;
    
    const geometry = new THREE.BufferGeometry();
    const positions = [];
    
    for (let i = 0; i < asteroidCount; i++) {
        // Random position in belt
        const angle = Math.random() * Math.PI * 2;
        const radius = innerRadius + Math.random() * (outerRadius - innerRadius);
        const height = (Math.random() - 0.5) * 10; // Small vertical variation
        
        const x = Math.cos(angle) * radius;
        const y = height;
        const z = Math.sin(angle) * radius;
        
        positions.push(x, y, z);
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

// Create Planet Labels
function createPlanetLabels() {
    // Create labels for each planet
    const labelData = [
        { name: 'Matahari', object: sun },
        ...planets.map(p => ({ name: p.userData.data.name, object: p }))
    ];
    
    labelData.forEach(data => {
        // Create canvas for label
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 256;
        canvas.height = 64;
        
        // Draw label background
        context.fillStyle = 'rgba(27, 38, 59, 0.8)';
        context.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw text
        context.font = 'Bold 24px Inter, Arial';
        context.fillStyle = '#e0e1dd';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(data.name, canvas.width / 2, canvas.height / 2);
        
        // Create texture from canvas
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

function animate() {
    requestAnimationFrame(animate);
    
    if (isPlaying) {
        // Rotate sun
        sun.rotation.y += 0.002;
        
        // Animate planets
        planets.forEach(planet => {
            planet.userData.angle += planet.userData.data.speed * speedMultiplier * 0.02;
            
            const x = Math.cos(planet.userData.angle) * planet.userData.distance;
            const z = Math.sin(planet.userData.angle) * planet.userData.distance;
            
            planet.position.set(x, 0, z);
            planet.rotation.y += 0.02;
        });
        
        // Rotate asteroid belt slowly
        if (asteroidBelt) {
            asteroidBelt.rotation.y += 0.0005;
        }
    }
    
    // Update planet labels
    planetLabels.forEach(label => {
        const target = label.userData.target;
        if (target) {
            label.position.copy(target.position);
            label.position.y += target === sun ? 30 : (target.userData.data.radius * 3 + 10);
        }
    });
    
    // Camera follow planet
    if (followPlanet) {
        const targetPos = followPlanet.position.clone();
        
        if (followPlanet === sun) {
            // Static position for sun
            camera.position.set(cameraOffset.x, cameraOffset.y, cameraOffset.z);
            camera.lookAt(sun.position);
        } else {
            // Calculate camera position relative to planet's orbit
            const angle = followPlanet.userData.angle;
            
            // Position camera to follow planet along orbit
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
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
}

// Mouse interaction
function addMouseInteraction() {
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    
    renderer.domElement.addEventListener('click', (event) => {
        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects([sun, ...planets]);
        
        if (intersects.length > 0) {
            const object = intersects[0].object;
            if (object.userData.name) {
                showPlanetInfo(object.userData.name);
                
                // Update select dropdown
                document.getElementById('planet-select').value = object.userData.name;
            }
        }
    });
    
    // Zoom with mouse wheel
    renderer.domElement.addEventListener('wheel', (event) => {
        event.preventDefault();
        const delta = event.deltaY;
        
        if (followPlanet) {
            // Adjust camera offset when following planet
            cameraOffset.z += delta * 0.05;
            cameraOffset.z = Math.max(20, Math.min(200, cameraOffset.z));
        } else {
            // Normal zoom
            camera.position.z += delta * 0.1;
            camera.position.z = Math.max(100, Math.min(500, camera.position.z));
        }
    });
}

function showPlanetInfo(planetKey) {
    const data = planetData[planetKey];
    const infoPanel = document.getElementById('planet-info');
    
    let html = `
        <h3>${data.name}</h3>
        <p class="planet-description">${data.description}</p>
        <div class="planet-facts">
            <h4>Fakta Menarik:</h4>
            <ul>
                ${data.facts.map(fact => `<li>${fact}</li>`).join('')}
            </ul>
        </div>
    `;
    
    infoPanel.innerHTML = html;
    
    // Set camera to follow the clicked planet
    if (planetKey === 'sun') {
        followPlanet = sun;
        cameraOffset = { x: 0, y: 80, z: 150 }; // Lebih jauh untuk matahari
    } else {
        const planet = planets.find(p => p.userData.name === planetKey);
        if (planet) {
            followPlanet = planet;
            cameraOffset = { x: 0, y: 30, z: planet.userData.data.radius * 8 };
        }
    }
}

// Control handlers
document.getElementById('speed-control').addEventListener('input', (e) => {
    speedMultiplier = parseFloat(e.target.value);
    document.getElementById('speed-value').textContent = speedMultiplier.toFixed(1) + 'x';
});

document.getElementById('scale-control').addEventListener('input', (e) => {
    scaleMultiplier = parseFloat(e.target.value);
    document.getElementById('scale-value').textContent = scaleMultiplier.toFixed(1) + 'x';
    
    // Update planet sizes
    planets.forEach(planet => {
        const baseRadius = planet.userData.data.radius;
        planet.scale.set(scaleMultiplier / 5, scaleMultiplier / 5, scaleMultiplier / 5);
    });
});

document.getElementById('play-pause').addEventListener('click', (e) => {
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

document.getElementById('reset-view').addEventListener('click', () => {
    followPlanet = null;
    camera.position.set(0, 150, 300);
    camera.lookAt(0, 0, 0);
    
    // Reset info panel
    const infoPanel = document.getElementById('planet-info');
    infoPanel.innerHTML = `
        <h3>Informasi Planet</h3>
        <p class="info-hint">Klik planet untuk melihat informasi detail</p>
    `;
});

document.getElementById('planet-select').addEventListener('change', (e) => {
    const planetKey = e.target.value;
    
    if (planetKey === 'overview') {
        followPlanet = null;
        camera.position.set(0, 150, 300);
        camera.lookAt(0, 0, 0);
        
        // Reset info panel
        const infoPanel = document.getElementById('planet-info');
        infoPanel.innerHTML = `
            <h3>Informasi Planet</h3>
            <p class="info-hint">Klik planet untuk melihat informasi detail</p>
        `;
    } else {
        showPlanetInfo(planetKey);
    }
});

document.getElementById('show-orbits').addEventListener('change', (e) => {
    scene.children.forEach(child => {
        if (child.userData.isOrbit) {
            child.visible = e.target.checked;
        }
    });
});

document.getElementById('show-labels').addEventListener('change', (e) => {
    planetLabels.forEach(label => {
        label.visible = e.target.checked;
    });
});

document.getElementById('show-stars').addEventListener('change', (e) => {
    scene.children.forEach(child => {
        if (child.type === 'Points') {
            child.visible = e.target.checked;
        }
    });
});

// Planet detail modal
function showPlanetDetail(planetKey) {
    const data = planetData[planetKey];
    const modal = document.getElementById('planet-modal');
    const modalBody = document.getElementById('modal-body');
    
    let html = `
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
    
    modalBody.innerHTML = html;
    modal.style.display = 'block';
    
    // Create 3D planet in modal
    setTimeout(() => {
        createModalPlanet(planetKey);
    }, 100);
}

function createModalPlanet(planetKey) {
    const container = document.getElementById('modal-planet-canvas');
    if (!container) return;
    
    // Clear previous canvas if exists
    container.innerHTML = '';
    
    const data = planetData[planetKey];
    
    // Create scene
    const modalScene = new THREE.Scene();
    
    // Create camera
    const modalCamera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
    modalCamera.position.z = 180;
    
    // Create renderer
    const modalRenderer = new THREE.WebGLRenderer({ 
        antialias: true, 
        alpha: true 
    });
    modalRenderer.setSize(250, 250);
    modalRenderer.setClearColor(0x000000, 0);
    container.appendChild(modalRenderer.domElement);
    
    // Add lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    modalScene.add(ambientLight);
    
    const pointLight = new THREE.PointLight(0xffffff, 1.2, 500);
    pointLight.position.set(80, 80, 120);
    modalScene.add(pointLight);
    
    // Determine radius based on planet
    let radius = 60;
    if (planetKey === 'sun') radius = 70;
    else if (planetKey === 'jupiter') radius = 65;
    else if (planetKey === 'saturn') radius = 60;
    
    // Create planet
    const geometry = new THREE.SphereGeometry(radius, 32, 32);
    const textureLoader = new THREE.TextureLoader();
    
    let material;
    
    if (planetKey === 'sun') {
        const sunTexture = textureLoader.load('assets/8k_sun.jpg');
        material = new THREE.MeshStandardMaterial({
            map: sunTexture,
            emissive: 0xe0a830,
            emissiveIntensity: 0.4,
            emissiveMap: sunTexture
        });
    } else if (data.texture) {
        const texture = textureLoader.load(data.texture);
        material = new THREE.MeshStandardMaterial({
            map: texture,
            roughness: 0.8,
            metalness: 0.2
        });
    } else {
        material = new THREE.MeshStandardMaterial({
            color: data.color,
            roughness: 0.8,
            metalness: 0.2
        });
    }
    
    const planet = new THREE.Mesh(geometry, material);
    modalScene.add(planet);
    
    // Add rings for Saturn
    if (data.hasRings) {
        const ringGeometry = new THREE.RingGeometry(radius * 1.4, radius * 2.2, 64);
        const ringTexture = textureLoader.load(data.ringTexture || 'assets/8k_saturn_ring_alpha.png');
        const ringMaterial = new THREE.MeshBasicMaterial({
            map: ringTexture,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.8
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = Math.PI / 2.5;
        planet.add(ring);
    }
    
    // Animation loop for modal planet
    function animateModalPlanet() {
        if (document.getElementById('planet-modal').style.display !== 'block') {
            return; // Stop animation when modal is closed
        }
        requestAnimationFrame(animateModalPlanet);
        planet.rotation.y += 0.005;
        modalRenderer.render(modalScene, modalCamera);
    }
    
    animateModalPlanet();
}

function closeModal() {
    document.getElementById('planet-modal').style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('planet-modal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
}

// Smooth scroll function
function scrollToSimulation() {
    document.getElementById('simulation').scrollIntoView({ behavior: 'smooth' });
}


// Initialize when page loads
window.addEventListener('DOMContentLoaded', () => {
    initThreeJS();
    
    // Initialize planet card 3D renders
    initPlanetCards();
    
    // Initialize stats counter animation
    initStatsCounter();
    
    // Initialize hamburger menu
    initHamburgerMenu();
    
    // Add smooth scroll for navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            document.querySelector(targetId).scrollIntoView({ behavior: 'smooth' });
            
            // Update active link
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            // Close mobile menu
            const navMenu = document.getElementById('nav-menu');
            const hamburger = document.getElementById('hamburger');
            navMenu.classList.remove('active');
            hamburger.classList.remove('active');
        });
    });
});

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
    card.classList.remove('opened');
}

// Stats Counter Animation
function initStatsCounter() {
    const statsSection = document.querySelector('.stats-section');
    const statNumbers = document.querySelectorAll('.stat-number');
    let hasAnimated = false;
    
    // Intersection Observer untuk detect saat section visible
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !hasAnimated) {
                hasAnimated = true;
                animateStats();
            }
        });
    }, {
        threshold: 0.5 // Trigger saat 50% section visible
    });
    
    if (statsSection) {
        observer.observe(statsSection);
    }
    
    function animateStats() {
        statNumbers.forEach(statNumber => {
            const target = parseFloat(statNumber.getAttribute('data-target'));
            const duration = 2000; // 2 detik
            const increment = target / (duration / 16); // 60fps
            let current = 0;
            
            const timer = setInterval(() => {
                current += increment;
                
                if (current >= target) {
                    current = target;
                    clearInterval(timer);
                }
                
                // Format angka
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

// Initialize 3D Planet Cards
function initPlanetCards() {
    const planetCardData = [
        { id: 'sun-canvas', key: 'sun', radius: 50, hasRings: false },
        { id: 'mercury-canvas', key: 'mercury', radius: 30, hasRings: false },
        { id: 'venus-canvas', key: 'venus', radius: 35, hasRings: false },
        { id: 'earth-canvas', key: 'earth', radius: 35, hasRings: false },
        { id: 'mars-canvas', key: 'mars', radius: 32, hasRings: false },
        { id: 'jupiter-canvas', key: 'jupiter', radius: 45, hasRings: false },
        { id: 'saturn-canvas', key: 'saturn', radius: 40, hasRings: true },
        { id: 'uranus-canvas', key: 'uranus', radius: 36, hasRings: false },
        { id: 'neptune-canvas', key: 'neptune', radius: 36, hasRings: false }
    ];
    
    planetCardData.forEach(data => {
        createPlanetCard(data.id, data.key, data.radius, data.hasRings);
    });
}

function createPlanetCard(canvasId, planetKey, radius, hasRings) {
    const container = document.getElementById(canvasId);
    if (!container) return;
    
    // Create scene
    const cardScene = new THREE.Scene();
    
    // Create camera
    const cardCamera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
    cardCamera.position.z = 150;
    
    // Create renderer
    const cardRenderer = new THREE.WebGLRenderer({ 
        antialias: true, 
        alpha: true 
    });
    cardRenderer.setSize(180, 180);
    cardRenderer.setClearColor(0x000000, 0);
    container.appendChild(cardRenderer.domElement);
    
    // Add lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    cardScene.add(ambientLight);
    
    const pointLight = new THREE.PointLight(0xffffff, 1.2, 500);
    pointLight.position.set(50, 50, 100);
    cardScene.add(pointLight);
    
    // Create planet
    const geometry = new THREE.SphereGeometry(radius, 32, 32);
    const textureLoader = new THREE.TextureLoader();
    
    let material;
    const planetInfo = planetData[planetKey];
    
    if (planetKey === 'sun') {
        const sunTexture = textureLoader.load('assets/8k_sun.jpg');
        material = new THREE.MeshStandardMaterial({
            map: sunTexture,
            emissive: 0xe0a830,
            emissiveIntensity: 0.4,
            emissiveMap: sunTexture
        });
    } else if (planetInfo.texture) {
        const texture = textureLoader.load(planetInfo.texture);
        material = new THREE.MeshStandardMaterial({
            map: texture,
            roughness: 0.8,
            metalness: 0.2
        });
    } else {
        material = new THREE.MeshStandardMaterial({
            color: planetInfo.color,
            roughness: 0.8,
            metalness: 0.2
        });
    }
    
    const planet = new THREE.Mesh(geometry, material);
    cardScene.add(planet);
    
    // Add rings for Saturn
    if (hasRings) {
        const ringGeometry = new THREE.RingGeometry(radius * 1.4, radius * 2.2, 64);
        const ringTexture = textureLoader.load('assets/8k_saturn_ring_alpha.png');
        const ringMaterial = new THREE.MeshBasicMaterial({
            map: ringTexture,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.8
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = Math.PI / 2.5;
        planet.add(ring);
    }
    
    // Animation loop for this card
    function animateCard() {
        requestAnimationFrame(animateCard);
        planet.rotation.y += 0.005;
        cardRenderer.render(cardScene, cardCamera);
    }
    
    animateCard();
}
