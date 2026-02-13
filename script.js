// State variables for smoothing
let currentX = 0;
let currentY = 0;
let targetX = 0;
let targetY = 0;

// LERP factor: Determines the speed of the smoothing.
// 0.1 means moving 10% of the distance to the target per frame.
// Lower = smoother but more lag. Higher = faster but jittery.
const LERP_FACTOR = 0.1;

// Calibration state
const CLICKS_REQUIRED = 5;
const TOTAL_POINTS = 9;
let calibrationProgress = {}; // Store clicks per point ID

// DOM Elements
const cursor = document.getElementById('gaze-cursor');
const permissionModal = document.getElementById('permission-modal');
const calibrationOverlay = document.getElementById('calibration-overlay');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const controlsDiv = document.getElementById('controls');
const errorMsg = document.getElementById('camera-error');

/**
 * Linear Interpolation (LERP) function.
 * Calculates a value between start and end based on the factor (t).
 * @param {number} start - Current position
 * @param {number} end - Target position
 * @param {number} t - Interpolation factor (0 to 1)
 * @returns {number} - The interpolated value
 */
function lerp(start, end, t) {
    return start * (1 - t) + end * t;
}

/**
 * Animation loop for smooth cursor movement.
 * Using requestAnimationFrame decouples rendering from the gaze data rate.
 */
function animate() {
    // Apply LERP to smooth out the jittery raw data
    currentX = lerp(currentX, targetX, LERP_FACTOR);
    currentY = lerp(currentY, targetY, LERP_FACTOR);

    // Update cursor position
    cursor.style.left = `${currentX}px`;
    cursor.style.top = `${currentY}px`;

    requestAnimationFrame(animate);
}

/**
 * Initialize WebGazer
 */
async function initWebGazer() {
    try {
        // Clear any previous error messages
        errorMsg.style.display = 'none';
        errorMsg.textContent = '';

        // WebGazer setup
        await webgazer.setGazeListener((data, elapsedTime) => {
            if (data == null) {
                return;
            }
            // Update target coordinates from raw data
            targetX = data.x;
            targetY = data.y;
        }).begin();

        // If successful:
        console.log("WebGazer started successfully");
        permissionModal.style.display = 'none';
        startCalibration();

        // Disable the default video preview to keep UI clean (optional, user preference)
        // webgazer.showVideoPreview(false);
        // Keeping it strictly enabled or default as it helps user know camera is on.
        // But usually for an eye tracker UI, we might want to hide it or move it.
        // Let's keep default behavior for now so user sees they are being tracked.

        // Position the video preview if it exists (WebGazer adds it to body)
        const videoContainer = document.getElementById('webgazerVideoContainer');
        if (videoContainer) {
            videoContainer.style.zIndex = '100'; // Behind modal/calibration
            videoContainer.style.position = 'fixed';
            videoContainer.style.top = '10px';
            videoContainer.style.left = '10px';
            videoContainer.style.width = '320px';
            videoContainer.style.height = '240px';
            videoContainer.style.pointerEvents = 'none'; // Don't block clicks
        }

        // Start the animation loop
        requestAnimationFrame(animate);

    } catch (err) {
        console.error("WebGazer init error:", err);
        handleCameraError(err);
    }
}

/**
 * Handle Camera Permission Errors
 */
function handleCameraError(error) {
    errorMsg.style.display = 'block';
    if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        errorMsg.textContent = "Camera access denied. Please allow camera access to use this eye tracker.";
    } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
        errorMsg.textContent = "No camera found. Please connect a webcam.";
    } else {
        errorMsg.textContent = `Error accessing camera: ${error.message}`;
    }
}

/**
 * Start Calibration Phase
 */
function startCalibration() {
    calibrationOverlay.style.display = 'block';
    controlsDiv.style.display = 'none';
    cursor.style.display = 'none'; // Hide cursor during calibration to avoid distraction

    // Reset progress
    calibrationProgress = {};
    for (let i = 1; i <= TOTAL_POINTS; i++) {
        calibrationProgress[i] = 0;
        const point = document.querySelector(`.point-${i}`);
        if (point) {
            point.style.backgroundColor = 'red';
            point.style.opacity = '1';
            point.style.pointerEvents = 'auto'; // Enable clicking
        }
    }
}

/**
 * Handle Calibration Click
 */
function handleCalibrationClick(event) {
    const point = event.target;
    const id = point.getAttribute('data-id');

    if (!id) return;

    // Increment click count
    if (!calibrationProgress[id]) calibrationProgress[id] = 0;
    calibrationProgress[id]++;

    // Visual feedback (change opacity or color based on progress)
    const opacity = 1 - (calibrationProgress[id] / CLICKS_REQUIRED);
    point.style.opacity = Math.max(0.2, opacity); // Don't disappear completely yet

    if (calibrationProgress[id] >= CLICKS_REQUIRED) {
        point.style.backgroundColor = '#4caf50'; // Green
        point.style.opacity = '0.5';
    }

    // Check if all points are done
    checkCalibrationCompletion();
}

/**
 * Check if all points have been clicked enough times
 */
function checkCalibrationCompletion() {
    let completed = 0;
    for (let i = 1; i <= TOTAL_POINTS; i++) {
        if (calibrationProgress[i] >= CLICKS_REQUIRED) {
            completed++;
        }
    }

    if (completed >= TOTAL_POINTS) {
        finishCalibration();
    }
}

/**
 * Finish Calibration and start Tracking UI
 */
function finishCalibration() {
    calibrationOverlay.style.display = 'none';
    cursor.style.display = 'block';
    controlsDiv.style.display = 'block';
    alert("Calibration Complete! The red cursor will now follow your gaze.");
}

// Event Listeners
startBtn.addEventListener('click', () => {
    initWebGazer();
});

restartBtn.addEventListener('click', () => {
    // WebGazer continues running, we just show the overlay again
    // and clear the model?
    // webgazer.clearData() is useful if we want to restart training from scratch.
    webgazer.clearData();
    startCalibration();
});

// Add click listeners to calibration points
document.querySelectorAll('.calibration-point').forEach(point => {
    point.addEventListener('click', handleCalibrationClick);
});

// Adjust video preview on window resize (optional)
window.addEventListener('resize', () => {
    // webgazer usually handles this, but we can enforce bounds if needed
});
