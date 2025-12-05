// Three.js Scene Setup
let scene, camera, renderer, mainObject;
let mouse = { x: 0, y: 0 };
let isRotating = true;
let currentShape = 'torus';

// Initialize Three.js Scene
function init() {
    // Scene
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0f0f23, 1, 15);

    // Camera
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.z = 5;

    // Renderer
    const canvas = document.getElementById('canvas3d');
    renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x6366f1, 2, 100);
    pointLight1.position.set(5, 5, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x8b5cf6, 2, 100);
    pointLight2.position.set(-5, -5, 5);
    scene.add(pointLight2);

    const pointLight3 = new THREE.PointLight(0xec4899, 1.5, 100);
    pointLight3.position.set(0, 5, -5);
    scene.add(pointLight3);

    // Create Main Object (Torus)
    createShape('torus');

    // Create Particle System
    createParticles();

    // Event Listeners
    window.addEventListener('resize', onWindowResize);
    document.addEventListener('mousemove', onMouseMove);
    
    // Button Events
    document.getElementById('exploreBtn').addEventListener('click', () => {
        createRandomShape();
    });
    
    document.getElementById('rotateBtn').addEventListener('click', () => {
        isRotating = !isRotating;
        document.getElementById('rotateBtn').textContent = 
            isRotating ? 'To\'xtatish' : 'Aylantirish';
    });

    // Gallery Item Events
    const galleryItems = document.querySelectorAll('.gallery-item');
    galleryItems.forEach(item => {
        item.addEventListener('click', () => {
            const shape = item.getAttribute('data-shape');
            createShape(shape);
            currentShape = shape;
        });
    });

    // Form Submit
    document.getElementById('contactForm').addEventListener('submit', (e) => {
        e.preventDefault();
        alert('Xabaringiz yuborildi! Tez orada aloqaga chiqamiz.');
        e.target.reset();
    });

    // Start Animation
    animate();
}

// Create Different 3D Shapes
function createShape(type) {
    if (mainObject) {
        scene.remove(mainObject);
    }

    let geometry;
    
    switch(type) {
        case 'cube':
            geometry = new THREE.BoxGeometry(2, 2, 2);
            break;
        case 'sphere':
            geometry = new THREE.SphereGeometry(1.5, 32, 32);
            break;
        case 'torus':
            geometry = new THREE.TorusGeometry(1.5, 0.6, 16, 100);
            break;
        case 'cone':
            geometry = new THREE.ConeGeometry(1.5, 3, 32);
            break;
        default:
            geometry = new THREE.TorusGeometry(1.5, 0.6, 16, 100);
    }

    const material = new THREE.MeshStandardMaterial({
        color: 0x6366f1,
        metalness: 0.7,
        roughness: 0.2,
        emissive: 0x6366f1,
        emissiveIntensity: 0.2,
        wireframe: false
    });

    mainObject = new THREE.Mesh(geometry, material);
    scene.add(mainObject);
}

// Create Random Shape
function createRandomShape() {
    const shapes = ['cube', 'sphere', 'torus', 'cone'];
    const randomShape = shapes[Math.floor(Math.random() * shapes.length)];
    createShape(randomShape);
    currentShape = randomShape;
}

// Create Particle System
function createParticles() {
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 1000;
    const posArray = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 20;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.05,
        color: 0x6366f1,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending
    });

    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    // Animate particles
    function animateParticles() {
        particlesMesh.rotation.y += 0.0005;
        particlesMesh.rotation.x += 0.0002;
    }

    // Add to animation loop
    window.animateParticles = animateParticles;
}

// Mouse Move Handler
function onMouseMove(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
}

// Window Resize Handler
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Animation Loop
function animate() {
    requestAnimationFrame(animate);

    // Rotate main object
    if (mainObject) {
        if (isRotating) {
            mainObject.rotation.x += 0.005;
            mainObject.rotation.y += 0.01;
        }

        // Mouse interaction
        mainObject.rotation.y += mouse.x * 0.01;
        mainObject.rotation.x += mouse.y * 0.01;

        // Floating animation
        mainObject.position.y = Math.sin(Date.now() * 0.001) * 0.3;

        // Color change based on rotation
        const hue = (mainObject.rotation.y * 50) % 360;
        mainObject.material.color.setHSL(hue / 360, 0.7, 0.5);
        mainObject.material.emissive.setHSL(hue / 360, 0.7, 0.3);
    }

    // Animate particles
    if (window.animateParticles) {
        window.animateParticles();
    }

    // Camera gentle movement
    camera.position.x += (mouse.x * 0.5 - camera.position.x) * 0.05;
    camera.position.y += (-mouse.y * 0.5 - camera.position.y) * 0.05;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
}

// Smooth Scroll for Navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Scroll Animation for Elements
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe all sections
document.querySelectorAll('section').forEach(section => {
    section.style.opacity = '0';
    section.style.transform = 'translateY(50px)';
    section.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
    observer.observe(section);
});

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', init);

// Additional Interactive Features
let colorChangeInterval;

// Random color change for object
function startColorChange() {
    colorChangeInterval = setInterval(() => {
        if (mainObject) {
            const randomColor = Math.random() * 0xffffff;
            mainObject.material.color.setHex(randomColor);
        }
    }, 2000);
}

// Stop color change
function stopColorChange() {
    clearInterval(colorChangeInterval);
}

// Add keyboard controls
document.addEventListener('keydown', (e) => {
    if (!mainObject) return;
    
    switch(e.key) {
        case 'ArrowUp':
            mainObject.position.y += 0.1;
            break;
        case 'ArrowDown':
            mainObject.position.y -= 0.1;
            break;
        case 'ArrowLeft':
            mainObject.position.x -= 0.1;
            break;
        case 'ArrowRight':
            mainObject.position.x += 0.1;
            break;
        case ' ':
            isRotating = !isRotating;
            break;
        case 'c':
            startColorChange();
            break;
        case 's':
            stopColorChange();
            break;
    }
});