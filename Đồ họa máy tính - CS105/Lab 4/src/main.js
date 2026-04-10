// --- 1. KHỞI TẠO SCENE & CAMERA ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a1a1a);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(5, 5, 5); // Đặt camera ở góc nhìn bao quát

// --- 2. RENDERER ---
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// --- 3. THÊM AXESHELPER (X-đỏ, Y-xanh lá, Z-xanh dương) ---
const axesHelper = new THREE.AxesHelper(3);
scene.add(axesHelper);

// --- 4. OBJECTS (Box & Plane) ---
const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshBasicMaterial({ color: 0x333333, side: THREE.DoubleSide })
);
plane.rotation.x = -Math.PI / 2;
scene.add(plane);

const box = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.5, 1.5),
    new THREE.MeshNormalMaterial()
);
box.position.y = 0.75;
scene.add(box);

// --- 5. ANIMATION LOOP ---
function animate() {
    requestAnimationFrame(animate);

    // BẮT BUỘC: Cập nhật controls trong mỗi khung hình
    controls.update(); 

    // Box tự xoay nhẹ để trông sinh động hơn
    box.rotation.y += 0.005;

    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- 6. THÊM ORBIT CONTROLS (Tương tác chuột) ---
// Biến 'controls' này giúp bạn xoay, thu phóng màn hình
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; // Tạo độ mượt khi xoay (quán tính)
controls.dampingFactor = 0.05;

animate();