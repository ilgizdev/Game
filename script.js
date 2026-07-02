let scene, camera, renderer, controls;
let cubeletSize = 1.0;
let gap = 0.05;
let cubelets = []; 

let moves = 0;
let startTime;
let timerInterval;

let isAnimating = false;
let animationQueue = []; 
let currentAnimation = null;

const moveCounterEl = document.getElementById('move-counter');
const timeCounterEl = document.getElementById('time-counter');

function init() {
    scene = new THREE.Scene();

    // Камера на весь экран
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(4.5, 4.5, 6.5);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    
    // Привязываем к главному полноэкранному контейнеру
    document.getElementById('canvas-container').appendChild(renderer.domElement);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.minDistance = 4;
    controls.maxDistance = 12;

    // Свет
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);
    
    const light1 = new THREE.DirectionalLight(0xffffff, 0.6);
    light1.position.set(6, 10, 8);
    scene.add(light1);

    const light2 = new THREE.DirectionalLight(0x00ffcc, 0.3);
    light2.position.set(-6, -5, -6);
    scene.add(light2);

    createCube();
    setupUIEvents();
    startTimer();
    animate();
}

function createCube() {
    const colors = {
        U: 0xffffff, // Белый
        D: 0xffe100, // Желтый
        L: 0xff3838, // Красный
        R: 0xff9f43, // Оранжевый
        F: 0x00ff66, // Зеленый
        B: 0x0066ff  // Синий
    };

    for (let x = -1; x <= 1; x++) {
        for (let y = -1; y <= 1; y++) {
            for (let z = -1; z <= 1; z++) {
                if (x === 0 && y === 0 && z === 0) continue;

                const geometry = new THREE.BoxGeometry(cubeletSize, cubeletSize, cubeletSize);
                
                const materials = [
                    new THREE.MeshStandardMaterial({ color: (x === 1) ? colors.R : 0x151518, roughness: 0.1 }),
                    new THREE.MeshStandardMaterial({ color: (x === -1) ? colors.L : 0x151518, roughness: 0.1 }),
                    new THREE.MeshStandardMaterial({ color: (y === 1) ? colors.U : 0x151518, roughness: 0.1 }),
                    new THREE.MeshStandardMaterial({ color: (y === -1) ? colors.D : 0x151518, roughness: 0.1 }),
                    new THREE.MeshStandardMaterial({ color: (z === 1) ? colors.F : 0x151518, roughness: 0.1 }),
                    new THREE.MeshStandardMaterial({ color: (z === -1) ? colors.B : 0x151518, roughness: 0.1 })
                ];

                const cubelet = new THREE.Mesh(geometry, materials);
                
                cubelet.position.set(
                    x * (cubeletSize + gap),
                    y * (cubeletSize + gap),
                    z * (cubeletSize + gap)
                );
                
                cubelet.userData = { gridX: x, gridY: y, gridZ: z };
                cubelets.push(cubelet);
                scene.add(cubelet);
            }
        }
    }
}

function requestRotation(rotationAxis, gridValue, targetAngle) {
    animationQueue.push({
        axis: rotationAxis,
        gridValue: gridValue,
        targetAngle: targetAngle,
        currentAngle: 0,
        group: new THREE.Group()
    });
}

function handleAnimations() {
    if (animationQueue.length === 0) {
        isAnimating = false;
        return;
    }

    isAnimating = true;
    currentAnimation = animationQueue[0];
    const anim = currentAnimation;
    const speed = 0.2; 

    if (anim.currentAngle === 0) {
        scene.add(anim.group);
        const layerCubelets = cubelets.filter(cubelet => {
            if (anim.axis === 'x') return cubelet.userData.gridX === anim.gridValue;
            if (anim.axis === 'y') return cubelet.userData.gridY === anim.gridValue;
            if (anim.axis === 'z') return cubelet.userData.gridZ === anim.gridValue;
            return false;
        });
        layerCubelets.forEach(cubelet => anim.group.add(cubelet));
    }

    let step = speed * Math.sign(anim.targetAngle);
    if (Math.abs(anim.currentAngle + step) >= Math.abs(anim.targetAngle)) {
        step = anim.targetAngle - anim.currentAngle;
        anim.currentAngle = anim.targetAngle;
    } else {
        anim.currentAngle += step;
    }

    if (anim.axis === 'x') anim.group.rotation.x += step;
    if (anim.axis === 'y') anim.group.rotation.y += step;
    if (anim.axis === 'z') anim.group.rotation.z += step;

    if (anim.currentAngle === anim.targetAngle) {
        while (anim.group.children.length > 0) {
            const child = anim.group.children[0];
            scene.attach(child);
            updateGridCoordinates(child);
        }
        scene.remove(anim.group);
        animationQueue.shift();
    }
}

function updateGridCoordinates(cubelet) {
    cubelet.userData.gridX = Math.round(cubelet.position.x / (cubeletSize + gap));
    cubelet.userData.gridY = Math.round(cubelet.position.y / (cubeletSize + gap));
    cubelet.userData.gridZ = Math.round(cubelet.position.z / (cubeletSize + gap));
}

function setupUIEvents() {
    document.querySelectorAll('.control-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (isAnimating) return; 

            const face = btn.getAttribute('data-face');
            const dir = parseInt(btn.getAttribute('data-dir')); 
            
            if (face === 'L') requestRotation('x', -1, dir * (Math.PI / 2));
            if (face === 'R') requestRotation('x', 1, -dir * (Math.PI / 2));
            if (face === 'U') requestRotation('y', 1, -dir * (Math.PI / 2));
            if (face === 'D') requestRotation('y', -1, dir * (Math.PI / 2));
            if (face === 'F') requestRotation('z', 1, -dir * (Math.PI / 2));
            if (face === 'B') requestRotation('z', -1, dir * (Math.PI / 2));

            moves++;
            moveCounterEl.innerText = `Ходы: ${moves}`;
        });
    });

    document.getElementById('reset-btn').addEventListener('click', () => {
        location.reload();
    });

    document.getElementById('scramble-btn').addEventListener('click', scrambleCube);

    document.getElementById('hint-btn').addEventListener('click', () => {
        document.getElementById('hint-text').classList.toggle('hidden');
    });
}

function scrambleCube() {
    if (isAnimating) return;
    for(let i = 0; i < 15; i++) {
        const axes = ['x', 'y', 'z'];
        const values = [-1, 1];
        const angles = [Math.PI/2, -Math.PI/2];
        const axis = axes[Math.floor(Math.random() * axes.length)];
        const value = values[Math.floor(Math.random() * values.length)];
        const angle = angles[Math.floor(Math.random() * angles.length)];
        requestRotation(axis, value, angle);
    }
    moves = 0;
    moveCounterEl.innerText = `Ходы: ${moves}`;
}

function startTimer() {
    startTime = Date.now();
    timerInterval = setInterval(() => {
        const elapsedTime = Date.now() - startTime;
        const seconds = Math.floor((elapsedTime / 1000) % 60);
        const minutes = Math.floor((elapsedTime / 1000 / 60) % 60);
        timeCounterEl.innerText = `Время: ${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }, 1000);
}

function animate() {
    requestAnimationFrame(animate);
    handleAnimations(); 
    controls.update();
    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

init();