// ASCII spinning donut - JavaScript (Node.js) version of donut.py
// Run with: node donut.js
// Stop with: Ctrl+C

function drawDonut() {
    let angle1 = 0.0;
    let angle2 = 0.0;

    // Clear the console
    process.stdout.write("\x1b[2J");

    setInterval(() => {
        const zBuffer = new Array(1760).fill(0.0);
        const pixels = new Array(1760).fill(" ");

        for (let j = 0; j < 628; j += 7) {
            for (let i = 0; i < 628; i += 2) {
                const sinI = Math.sin(i / 100.0);
                const cosJ = Math.cos(j / 100.0);
                const sinAngle1 = Math.sin(angle1);
                const sinJ = Math.sin(j / 100.0);
                const cosAngle1 = Math.cos(angle1);
                const height = cosJ + 2;
                const distance = 1 / (sinI * height * sinAngle1 + sinJ * cosAngle1 + 5);
                const cosI = Math.cos(i / 100.0);
                const cosAngle2 = Math.cos(angle2);
                const sinAngle2 = Math.sin(angle2);
                const sinHeight = sinI * height * cosAngle1 - sinJ * sinAngle1;

                const x = Math.floor(40 + 30 * distance * (cosI * height * cosAngle2 - sinHeight * sinAngle2));
                const y = Math.floor(12 + 15 * distance * (cosI * height * sinAngle2 + sinHeight * cosAngle2));
                const index = x + 80 * y;

                const brightness = Math.floor(
                    8 * ((sinJ * sinAngle1 - sinI * cosJ * cosAngle1) * cosAngle2
                        - sinI * cosJ * sinAngle1 - sinJ * cosAngle1 - cosI * cosJ * sinAngle2)
                );

                if (y >= 0 && y < 22 && x >= 0 && x < 80 && distance > zBuffer[index]) {
                    zBuffer[index] = distance;
                    const shades = ".,-~:;=!*#$@";
                    pixels[index] = shades[brightness > 0 ? brightness : 0];
                }
            }
        }

        // Move cursor to home position and print frame
        process.stdout.write("\x1b[H");
        process.stdout.write(pixels.join(""));

        angle1 += 0.30;
        angle2 += 0.15;
    }, 30); // ~33 fps
}

drawDonut();
