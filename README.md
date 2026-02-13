# Eye Tracker Prototype

A web-based eye tracker prototype using [WebGazer.js](https://webgazer.cs.brown.edu/).

## Requirements

*   **Webcam**: A functioning webcam is required.
*   **HTTPS or Localhost**: Due to browser security restrictions on camera access, this application must be run on `localhost` or a secure HTTPS connection. Opening the `index.html` file directly (file:// protocol) will likely fail.

## How to Run

1.  Navigate to this directory in your terminal:
    ```bash
    cd eye-tracker-prototype
    ```

2.  Start a local development server.
    *   If you have Python installed:
        ```bash
        # Python 3
        python3 -m http.server
        ```
    *   If you have Node.js/npm:
        ```bash
        npx http-server
        ```

3.  Open your browser and navigate to `http://localhost:8000` (or whatever port your server uses).

4.  Grant camera permissions when prompted.

## Features

### Calibration
The application starts with a calibration phase. You will see 9 red points on the screen.
1.  Look at a point.
2.  Click it 5 times while keeping your gaze fixed on it.
3.  The point will turn green/fade as you click.
4.  Repeat for all 9 points.

Once calibration is complete, the overlay will disappear, and a red cursor will track your eye movements.

### Smoothing (LERP)
Raw eye-tracking data can be jittery. This prototype uses **Linear Interpolation (LERP)** to smooth the cursor movement.

Instead of jumping directly to the new gaze coordinates, the cursor moves a fraction of the distance (defined by `LERP_FACTOR`, e.g., 0.1) towards the target in every animation frame.

```javascript
currentX = currentX + (targetX - currentX) * LERP_FACTOR;
```

This acts as a low-pass filter, reducing high-frequency noise (jitter) at the cost of a slight delay (lag), resulting in a much smoother user experience.

### Restarting
If the tracking becomes inaccurate, click the "Recalibrate" button in the bottom right corner to clear the data and start over.
