import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { coffeeSpillFragment, coffeeSpillVertex } from "./coffeeSpillShader";

gsap.registerPlugin(ScrollTrigger);

// Balls are the primitive of the liquid volume: the shader ray-marches their
// smooth union, so the spill is genuinely three-dimensional.
const MAX_BALLS = 64;

// The glass inside the hero photograph, in normalised image coordinates.
const RIM_U = 0.5;
const RIM_V = 0.215;
const MOUTH_HALF = 0.1;

type CupFrame = { pageX: number; pageY: number; mouth: number };

type Quality = {
  trail: number;
  petals: number;
  ice: number;
  drops: number;
  steps: number;
  maxPixels: number;
  dprCap: number;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

// Touch devices keep the same effect with a lighter ray-marching budget.
const pickQuality = (): Quality => {
  const coarse = window.matchMedia("(pointer: coarse)").matches || window.innerWidth <= 700;
  return coarse
    ? { trail: 22, petals: 9, ice: 5, drops: 6, steps: 24, maxPixels: 850000, dprCap: 1.4 }
    : { trail: 28, petals: 11, ice: 6, drops: 8, steps: 30, maxPixels: 2200000, dprCap: 1.6 };
};

// The glass sits at a fixed spot in the hero photograph, so the pour origin is
// read from the photo's layout box (object-fit: cover) in page coordinates.
// Layout geometry, not the rendered transform, keeps the origin steady while
// the photo itself scales on scroll.
const measureCup = (): CupFrame | null => {
  const photo = document.querySelector<HTMLImageElement>(".hero-photo");
  const hero = document.querySelector<HTMLElement>(".hero");
  if (!photo || !hero) return null;
  const width = photo.offsetWidth;
  const height = photo.offsetHeight;
  const naturalW = photo.naturalWidth || 1536;
  const naturalH = photo.naturalHeight || 1024;
  if (!width || !height) return null;

  const scale = Math.max(width / naturalW, height / naturalH);
  const drawW = naturalW * scale;
  const drawH = naturalH * scale;
  const heroRect = hero.getBoundingClientRect();

  return {
    pageX: heroRect.left + window.scrollX + photo.offsetLeft + (width - drawW) / 2 + RIM_U * drawW,
    pageY: heroRect.top + window.scrollY + photo.offsetTop + (height - drawH) / 2 + RIM_V * drawH,
    mouth: MOUTH_HALF * drawW,
  };
};

const compile = (gl: WebGL2RenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error("coffee spill shader:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
};

const createProgram = (gl: WebGL2RenderingContext, steps: number) => {
  const vertex = compile(gl, gl.VERTEX_SHADER, coffeeSpillVertex);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, coffeeSpillFragment(steps));
  if (!vertex || !fragment) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("coffee spill program:", gl.getProgramInfoLog(program));
    return null;
  }
  return program;
};

export function CoffeeSpill() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    const quality = pickQuality();
    const program = createProgram(gl, quality.steps);
    if (!program) return;

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      res: gl.getUniformLocation(program, "uRes"),
      view: gl.getUniformLocation(program, "uView"),
      focal: gl.getUniformLocation(program, "uFocal"),
      count: gl.getUniformLocation(program, "uCount"),
      balls: gl.getUniformLocation(program, "uBalls"),
      props: gl.getUniformLocation(program, "uProps"),
      opacity: gl.getUniformLocation(program, "uOpacity"),
      bounds: gl.getUniformLocation(program, "uScreenBounds"),
      boxMin: gl.getUniformLocation(program, "uBoxMin"),
      boxMax: gl.getUniformLocation(program, "uBoxMax"),
    };

    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const ballData = new Float32Array(MAX_BALLS * 4);
    const propData = new Float32Array(MAX_BALLS * 4);
    let frameHandle = 0;

    const draw = () => {
      const viewWidth = window.innerWidth;
      const viewHeight = window.innerHeight;

      // Supersample for a smooth liquid silhouette, but keep the ray-marching
      // buffer inside a budget so phones hold their frame rate.
      const dpr = Math.min(window.devicePixelRatio || 1, quality.dprCap);
      const fit = Math.sqrt(quality.maxPixels / Math.max(1, viewWidth * viewHeight));
      const ratio = Math.max(1.2, Math.min(dpr, fit));
      const bufferWidth = Math.max(1, Math.round(viewWidth * ratio));
      const bufferHeight = Math.max(1, Math.round(viewHeight * ratio));
      if (canvas.width !== bufferWidth || canvas.height !== bufferHeight) {
        canvas.width = bufferWidth;
        canvas.height = bufferHeight;
        gl.viewport(0, 0, bufferWidth, bufferHeight);
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      const cup = measureCup();
      if (!cup) return;

      // One timeline for the whole document: 0 at the top of the hero, 1 with
      // the footer in view. Every position below is a pure function of it, so
      // the spill stops dead when the scroll stops and reverses exactly.
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - viewHeight);
      const u = clamp(scrollY / Math.max(1, docHeight - viewHeight), 0, 1);
      if (u <= 0.0004) return;

      // The spill's own timeline runs across the whole document: it bursts out
      // of the mouth as soon as scrolling starts, then keeps falling so its
      // front stays ahead of the viewport all the way down to the footer.
      const bloomT = clamp(u / 0.1, 0, 1);

      const mouth = cup.mouth;
      const dropSpan = Math.max(0, document.documentElement.scrollHeight - cup.pageY - viewHeight * 0.05);
      // Front of the spill: it bursts up out of the mouth first, then falls all
      // the way to the footer as the page scrolls.
      const lift = mouth * 1.35 * easeOut(clamp(u / 0.06, 0, 1)) * (1 - smoothstep(0.06, 0.22, u));
      const frontPageY = cup.pageY - lift + dropSpan * Math.pow(u, 0.75);

      let count = 0;
      let minX = Infinity;
      let minY = Infinity;
      let minZ = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      let maxZ = -Infinity;

      const push = (
        pageX: number,
        pageY: number,
        z: number,
        radius: number,
        cream: number,
        stretch: number,
        ice: number,
      ) => {
        if (count >= MAX_BALLS || radius <= 0.6) return;
        const worldX = clamp(pageX, viewWidth * 0.08, viewWidth * 0.92) - viewWidth / 2;
        const worldY = pageY - scrollY - viewHeight / 2;
        const offset = count * 4;
        ballData[offset] = worldX;
        ballData[offset + 1] = worldY;
        ballData[offset + 2] = z;
        ballData[offset + 3] = radius;
        propData[offset] = cream;
        propData[offset + 1] = Math.max(0.3, stretch);
        propData[offset + 2] = ice;
        propData[offset + 3] = 0;
        const stretchedY = radius * Math.max(1, stretch);
        minX = Math.min(minX, worldX - radius);
        maxX = Math.max(maxX, worldX + radius);
        minY = Math.min(minY, worldY - stretchedY);
        maxY = Math.max(maxY, worldY + stretchedY);
        minZ = Math.min(minZ, z - radius);
        maxZ = Math.max(maxZ, z + radius);
        count += 1;
      };

      // 1 — the bloom: a hollow ring of liquid petals thrown out of the mouth,
      // exactly the shape the coffee makes as it leaves the glass.
      const bloomFade = 1 - 0.9 * smoothstep(0.78, 1, u);
      const bloomRadius = Math.max(
        mouth * 0.18,
        Math.min(mouth * 2.15, viewWidth * 0.34) * easeOut(bloomT) * (1 - 0.35 * u),
      );
      for (let index = 0; index < quality.petals; index += 1) {
        const angle = (index / quality.petals) * Math.PI * 2 + u * 2.6;
        const ring = bloomRadius * (0.7 + 0.3 * Math.sin(index * 2.3 + u * 4.4));
        push(
          cup.pageX + Math.cos(angle) * ring,
          frontPageY + Math.sin(angle) * ring * 0.68,
          Math.sin(angle) * bloomRadius * 0.45,
          bloomRadius * (0.34 + 0.08 * ((index % 3) / 2)) * bloomFade,
          ((index % 4) / 4) * 0.9,
          1 + 0.55 * Math.abs(Math.sin(angle)),
          0,
        );
      }

      // 2 — the falling column between the mouth and the front of the spill.
      // Parcels are spread by the distance they have fallen, so the stream is
      // dense at the cup and thins out as it stretches down the page.
      // The stream only has to cover what can be seen: from the mouth while the
      // glass is still on screen, otherwise from just above the viewport down to
      // the front, so it always reads as one continuous pour.
      const trailLength = Math.max(mouth, Math.min(frontPageY - cup.pageY, viewHeight * 1.7));
      const trailTop = frontPageY - trailLength;
      const trail: { x: number; y: number; z: number; radius: number; cream: number }[] = [];
      for (let index = 0; index < quality.trail; index += 1) {
        const t = (index + 1) / quality.trail;
        trail.push({
          x:
            cup.pageX +
            Math.sin(t * 3.2 + u * 2.4) * mouth * (0.1 + 0.5 * t) +
            Math.sin(t * 7.1 + u * 1.1) * mouth * 0.12 * t,
          y: trailTop + trailLength * Math.pow(t, 1.35),
          z: Math.sin(t * 4.6 + u * 2.0) * mouth * 0.35,
          radius: mouth * (0.4 - 0.12 * t) * (1 - 0.2 * u),
          cream: index % 4 === 0 ? 0.78 : index % 3 === 0 ? 0.4 : 0.08,
        });
      }
      trail.forEach((parcel, index) => {
        const above = trail[index - 1];
        const gap = above ? Math.abs(above.y - parcel.y) : parcel.radius * 2;
        const stretch = Math.min(7, Math.max(1, gap / (1.45 * parcel.radius)));
        push(parcel.x, parcel.y, parcel.z, parcel.radius, parcel.cream, stretch, 0);
      });

      // 3 — ice cubes tumbling out of the glass, each on its own lag so they
      // stay scattered instead of moving as one block.
      for (let index = 0; index < quality.ice; index += 1) {
        const born = 0.015 + (index / quality.ice) * 0.72;
        const age = clamp((u - born) / Math.max(0.001, 1 - born), 0, 1);
        if (age <= 0) continue;
        const lag = 0.62 + 0.34 * ((index * 0.37) % 1);
        const direction = index % 2 === 0 ? 1 : -1;
        push(
          cup.pageX + direction * mouth * (0.35 + 0.85 * age) + Math.sin(age * 7 + index * 1.7) * mouth * 0.3,
          cup.pageY + dropSpan * Math.pow(age, 0.75) * lag,
          Math.sin(index * 2.1) * mouth * 0.9,
          mouth * 0.19 * (1 - 0.12 * age),
          0,
          1.05,
          1,
        );
      }

      // 4 — droplets flung clear of the stream.
      for (let index = 0; index < quality.drops; index += 1) {
        const born = 0.01 + (index / quality.drops) * 0.66;
        const age = clamp((u - born) / Math.max(0.001, 1 - born), 0, 1);
        if (age <= 0) continue;
        const lag = 0.5 + 0.45 * ((index * 0.61) % 1);
        const spread = mouth * (0.5 + 1.5 * ((index * 0.43) % 1));
        push(
          cup.pageX + Math.sin(index * 1.9 + age * 5) * spread,
          cup.pageY + dropSpan * Math.pow(age, 0.85) * lag,
          Math.sin(index) * mouth,
          mouth * (0.07 + 0.07 * ((index * 0.29) % 1)),
          (index % 3) / 3,
          1.6,
          0,
        );
      }

      // 5 — what has already run down settles across the footer.
      const settle = smoothstep(0.78, 0.98, u);
      if (settle > 0.001) {
        const baseY = docHeight - viewHeight * 0.045;
        for (let index = 0; index < 5; index += 1) {
          push(
            cup.pageX + (index - 2) * viewWidth * 0.19 * (0.55 + 0.45 * settle),
            baseY + Math.sin(index * 2.2) * viewHeight * 0.02,
            Math.sin(index * 1.3) * mouth * 0.5,
            mouth * (0.34 + 0.18 * settle) * settle,
            0.15 * index,
            0.35,
            0,
          );
        }
      }

      if (count === 0) return;

      gl.uniform2f(uniforms.res, bufferWidth, bufferHeight);
      gl.uniform2f(uniforms.view, viewWidth, viewHeight);
      gl.uniform1f(uniforms.focal, Math.max(viewWidth, viewHeight) * 0.9);
      gl.uniform1i(uniforms.count, count);
      gl.uniform4fv(uniforms.balls, ballData);
      gl.uniform4fv(uniforms.props, propData);
      gl.uniform1f(uniforms.opacity, 1);
      gl.uniform4f(
        uniforms.bounds,
        minX + viewWidth / 2 - 60,
        minY + viewHeight / 2 - 60,
        maxX + viewWidth / 2 + 60,
        maxY + viewHeight / 2 + 60,
      );
      gl.uniform3f(uniforms.boxMin, minX - 4, minY - 4, minZ - 4);
      gl.uniform3f(uniforms.boxMax, maxX + 4, maxY + 4, maxZ + 4);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const schedule = () => {
      if (frameHandle) return;
      frameHandle = window.requestAnimationFrame(() => {
        frameHandle = 0;
        draw();
      });
    };

    // The whole document is the timeline: the spill starts with the first
    // scroll movement and reaches the footer at the last one. Progress is read
    // straight from the scroll position, so the spill stops, holds and rewinds
    // with the scroll and never animates on its own.
    const trigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 0,
      end: "max",
      onUpdate: () => schedule(),
      onRefresh: () => schedule(),
    });

    const onResize = () => schedule();
    window.addEventListener("resize", onResize);
    schedule();

    return () => {
      trigger.kill();
      window.removeEventListener("resize", onResize);
      if (frameHandle) window.cancelAnimationFrame(frameHandle);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, []);

  return <canvas ref={canvasRef} className="spill-canvas" aria-hidden="true" />;
}
