const video = document.getElementById('video');
const canvas = document.getElementById('final-canvas');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('start-btn');
const downloadBtn = document.getElementById('download-btn');
const toggle = document.getElementById('filter-toggle');
const countdownEl = document.getElementById('countdown');
const flashOverlay = document.getElementById('flash-overlay');

let photos = [];
let isColor = false;

// 1. Init Camera
navigator.mediaDevices.getUserMedia({ video: true })
    .then(stream => video.srcObject = stream)
    .catch(err => alert("Camera access denied!"));

// 2. Filter Toggle
toggle.addEventListener('change', (e) => {
    isColor = e.target.checked;
    video.className = isColor ? "" : "bw";
});

// 3. Start Session
startBtn.addEventListener('click', async () => {
    photos = [];
    startBtn.disabled = true;

    for (let i = 0; i < 4; i++) {
        for (let j = 3; j > 0; j--) {
            countdownEl.innerText = j;
            await new Promise(r => setTimeout(r, 1000));
        }
        countdownEl.innerText = "";
        
        // Flash & Capture
        flashOverlay.style.opacity = "1";
        takeSnap();
        setTimeout(() => flashOverlay.style.opacity = "0", 100);
        
        await new Promise(r => setTimeout(r, 1000));
    }

    renderStrip();
    document.getElementById('page-1').classList.remove('active');
    document.getElementById('page-2').classList.add('active');
});

function takeSnap() {
    const temp = document.createElement('canvas');
    temp.width = video.videoWidth;
    temp.height = video.videoHeight;
    const tCtx = temp.getContext('2d');

    tCtx.filter = isColor ? 
        "sepia(0.25) contrast(1.15) brightness(1.1) saturate(1.4) hue-rotate(-5deg)" : 
        "grayscale(1) contrast(1.3)";

    tCtx.translate(temp.width, 0);
    tCtx.scale(-1, 1);
    tCtx.drawImage(video, 0, 0);
    photos.push(temp.toDataURL('image/png'));
}

function renderStrip() {
    canvas.width = 400;
    canvas.height = 1250;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let loaded = 0;
    photos.forEach((src, i) => {
        const img = new Image();
        img.src = src;
        img.onload = () => {
            const y = 30 + (i * 290);
            ctx.drawImage(img, 25, y, 350, 265);
            ctx.strokeStyle = "black";
            ctx.lineWidth = 4;
            ctx.strokeRect(25, y, 350, 265);

            loaded++;
            if (loaded === 4) {
                ctx.fillStyle = "black";
                ctx.font = "20px Silkscreen";
                ctx.textAlign = "center";
                ctx.fillText("NII..PHOTOBOOTH 2026 ✦", 200, 1210);
            }
        };
    });
}

// 4. DOWNLOAD LOGIC
downloadBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = `SketchBooth_${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
});