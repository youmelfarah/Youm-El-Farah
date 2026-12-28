"use client";

import * as React from "react";

const VERTEX = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;

/**
 * Tulle veil with a scalloped lace hem. u_open runs 0 (covering the hero) to 1
 * (gathered at the left edge). Coordinates are CSS pixels, origin bottom-left.
 */
const FRAGMENT = `
precision highp float;
uniform vec2 u_size;
uniform float u_dpr, u_time, u_open, u_gust, u_compact;

void main() {
  vec2 px = gl_FragCoord.xy / u_dpr;
  vec2 uv = px / u_size;

  // The top is pulled first and the hem trails behind it
  float open = clamp(u_open * 1.4 - 0.4 * (1.0 - uv.y), 0.0, 1.0);
  open = open * open * (3.0 - 2.0 * open);

  float restWide = 0.085 + 0.05 * pow(1.0 - uv.y, 2.0) + 0.015 * sin(uv.y * 4.0 + 0.8);
  float restCompact = 0.24 * smoothstep(0.5, 1.0, uv.y);
  float rest = mix(restWide, restCompact, u_compact);

  float sway = (0.004 + 0.02 * sin(open * 3.1416) + 0.012 * u_gust)
    * sin(uv.y * 6.0 + u_time * 1.1) * (1.15 - uv.y);
  float edge = (mix(1.12, rest, open) + sway) * u_size.x;

  float fromEdge = edge - px.x;
  float scallop = 9.0 * abs(sin(px.y / 38.0 * 3.1416));
  float d = fromEdge - 9.0 + scallop;
  if (d < 0.0 || edge < 24.0) { gl_FragColor = vec4(0.0); return; }

  float u = px.x / edge;
  float drift = 1.4 * sin(uv.y * 2.1 + u_time * 0.35) + 0.5 * sin(uv.y * 5.0 - u_time * 0.5);
  float folds = mix(34.0, 20.0, open);
  float f1 = 0.5 + 0.5 * sin(u * folds + drift);
  float f2 = 0.5 + 0.5 * sin(u * folds * 2.3 - drift * 1.3 + 1.0);
  float fold = 0.7 * f1 * f1 + 0.3 * f2 * f2;

  // Net weave, faded where the cloth overlaps itself
  vec2 w = abs(fract(vec2(px.x + px.y, px.x - px.y) / 5.0) - 0.5);
  float net = smoothstep(0.34, 0.5, max(w.x, w.y));

  float alpha = mix(0.24, 0.30, open) + 0.42 * fold + 0.07 * net * (1.0 - fold);

  // Lace hem: a row of five-petal flowers on open net
  float band = 1.0 - smoothstep(40.0, 48.0, d);
  vec2 c = vec2(fract(px.y / 38.0) - 0.5, (d - 21.0) / 38.0);
  float rad = length(c);
  float petals = 0.36 * (0.62 + 0.38 * abs(cos(2.5 * atan(c.y, c.x))));
  float flower = (1.0 - smoothstep(petals - 0.03, petals, rad)) * smoothstep(0.06, 0.09, rad);
  float border = 1.0 - smoothstep(1.5, 3.0, d);
  float inner = 1.0 - smoothstep(0.6, 1.6, abs(d - 44.0));
  float lace = max(max(flower * 0.9, border), inner * 0.7);
  alpha = mix(alpha, max(0.18 + 0.12 * net, lace), band);

  vec3 shade = mix(vec3(0.80, 0.71, 0.77), vec3(1.0, 0.985, 0.965), clamp(fold * 1.3 + 0.25 + lace * band, 0.0, 1.0));
  alpha = clamp(alpha, 0.0, 0.94);
  gl_FragColor = vec4(shade * alpha, alpha);
}`;

const OPEN_DELAY_MS = 450;
const OPEN_MS = 2600;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

/** Decorative: the hero is complete without it, so any WebGL failure just leaves it out. */
export function BridalVeil({ className }: { className?: string }) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", { alpha: true, premultipliedAlpha: true });
    if (!canvas || !gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vs || !fs || !program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const attr = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);

    const at = (name: string) => gl.getUniformLocation(program, name);
    const uSize = at("u_size");
    const uDpr = at("u_dpr");
    const uTime = at("u_time");
    const uOpen = at("u_open");
    const uGust = at("u_gust");
    const uCompact = at("u_compact");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let gust = 0;
    let frame = 0;
    let visible = true;
    let lastX = 0;

    const draw = (now: number) => {
      const elapsed = now - start;
      const open = reduced ? 1 : Math.min(1, Math.max(0, (elapsed - OPEN_DELAY_MS) / OPEN_MS));
      gust *= 0.96;
      gl.uniform1f(uTime, reduced ? 0 : elapsed / 1000);
      gl.uniform1f(uOpen, open);
      gl.uniform1f(uGust, gust);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      draw(now);
      frame = visible ? requestAnimationFrame(loop) : 0;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const { clientWidth: w, clientHeight: h } = canvas;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uSize, w, h);
      gl.uniform1f(uDpr, dpr);
      gl.uniform1f(uCompact, w < 1024 ? 1 : 0);
      draw(performance.now());
    };

    const onPointer = (e: PointerEvent) => {
      gust = Math.min(1, gust + Math.abs(e.clientX - lastX) / 900);
      lastX = e.clientX;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    canvas.style.opacity = "1";

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame && !reduced) frame = requestAnimationFrame(loop);
    });
    io.observe(canvas);
    if (!reduced) {
      frame = requestAnimationFrame(loop);
      window.addEventListener("pointermove", onPointer, { passive: true });
    }

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buffer);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{ opacity: 0, transition: "opacity 200ms ease-out", pointerEvents: "none" }}
    />
  );
}
