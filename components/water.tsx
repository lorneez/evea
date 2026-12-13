"use client";

import { useEffect, useRef } from "react";

/* Soft flowing colour behind the page. A full-screen shader: noise bends the
   coordinates of more noise, which reads as slow water rather than moving blobs.
   Drawn small and scaled up (it has no hard edges) at 30fps to stay cheap under
   the glass panels. Without WebGL the CSS gradient on .water shows instead. */

const VERTEX = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAGMENT = `
precision highp float;
uniform vec2 res;
uniform float time;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

void main() {
  vec2 uv = gl_FragCoord.xy / res;
  vec2 p = uv * vec2(res.x / res.y, 1.0) * 1.5;
  float t = time * 0.035;

  vec2 q = vec2(noise(p + vec2(t, t * 0.6)), noise(p + vec2(5.2 - t * 0.7, 1.3 + t)));
  vec2 r = vec2(noise(p + 1.8 * q + vec2(1.7 + t * 0.8, 9.2)), noise(p + 1.8 * q + vec2(8.3, 2.8 - t * 0.9)));

  vec3 ivory = vec3(0.965, 0.945, 0.925);
  vec3 blush = vec3(0.957, 0.867, 0.894);
  vec3 rose  = vec3(0.835, 0.604, 0.682);
  vec3 peach = vec3(0.949, 0.847, 0.796);

  vec3 c = ivory;
  c = mix(c, blush, smoothstep(0.30, 0.70, r.x));
  c = mix(c, peach, smoothstep(0.40, 0.80, q.y) * 0.82);
  c = mix(c, rose, smoothstep(0.45, 0.85, r.y) * 0.45);

  // long, faint ribbons of light riding the current
  float ribbon = sin((p.y + p.x * 0.45 + r.x * 2.2 + q.y) * 3.6 - t * 3.0);
  c = mix(c, vec3(1.0, 0.982, 0.968), smoothstep(0.55, 1.0, ribbon) * 0.18);

  gl_FragColor = vec4(c, 1.0);
}
`;

export default function Water() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!canvas || !gl) return;

    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    // one triangle that covers the screen
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    const res = gl.getUniformLocation(program, "res");
    const time = gl.getUniformLocation(program, "time");

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    let elapsed = 20; // start mid-flow, not from a flat field

    const draw = () => {
      gl.uniform1f(time, elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const resize = () => {
      canvas.width = Math.ceil(canvas.clientWidth * 0.4);
      canvas.height = Math.ceil(canvas.clientHeight * 0.4);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(res, canvas.width, canvas.height);
      draw();
    };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < 32) return;
      elapsed += Math.min(now - last, 100) / 1000;
      last = now;
      draw();
    };
    const play = () => {
      cancelAnimationFrame(frame);
      if (!still.matches) frame = requestAnimationFrame(tick);
    };

    resize();
    play();
    window.addEventListener("resize", resize);
    still.addEventListener("change", play);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      still.removeEventListener("change", play);
    };
  }, []);

  return <canvas ref={ref} className="water absolute inset-0 h-full w-full" />;
}
