import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { coffeeSpillFragment, coffeeSpillVertex } from "./coffeeSpillShader";

gsap.registerPlugin(ScrollTrigger);

const MAX_BALLS = 40;
// The cup inside the hero photograph, as a fraction of the floating-glass box.
const RIM_X = 0.54;
const RIM_Y = 0.205;
const CUP_HALF = 0.245;
// Gravity in viewport-heights per unit of scroll progress: the coffee falls a
// little over one screen height across the hero, which keeps it believable.
const GRAVITY = 3.6;
const FLOW_START = 0.1;
const STREAM_COUNT = 24;
const STREAM_STEP = 0.03;

type ParticleSpec = {
  born: number;
  vx: number;
  vy: number;
  z: number;
  r: number;
  cream: number;
  ice: number;
};

let seed = 20240517;
const random = () => {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return seed / 0x7fffffff;
};

const droplets: ParticleSpec[] = Array.from({ length: 7 }, (_, i) => ({
  born: 0.15 + i * 0.05 + random() * 0.025,
  vx: (random() - 0.5) * 3,
  vy: -(0.55 + random() * 0.7),
  z: (random() - 0.35) * 260,
  r: 0.15 + random() * 0.13,
  cream: random() * 0.5,
  ice: 0,
}));

const crown: ParticleSpec[] = Array.from({ length: 3 }, (_, i) => ({
  born: 0.14 + i * 0.018,
  vx: (-1 + i) * 1.6,
  vy: -(0.85 + 0.2 * (i % 2)),
  z: i % 2 === 0 ? -50 : 70,
  r: 0.16 + 0.05 * (i % 2),
  cream: 0.06 * i,
  ice: 0,
}));

const iceCubes: ParticleSpec[] = Array.from({ length: 3 }, (_, i) => ({
  born: 0.18 + i * 0.07,
  vx: (i - 1) * 1.15 + 0.2,
  vy: -(0.5 + 0.1 * i),
  z: (i - 1) * 90,
  r: 0.18,
  cream: 0,
  ice: 1,
}));

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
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

const createProgram = (gl: WebGL2RenderingContext) => {
  const vertex = compile(gl, gl.VERTEX_SHADER, coffeeSpillVertex);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, coffeeSpillFragment);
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

type CupFrame = { x: number; y: number; half: number };

const measureCup = (): CupFrame | null => {
  const element = document.querySelector<HTMLImageElement>(".floating-glass");
  if (!element) return null;
  const width = element.offsetWidth;
  const height = element.offsetHeight;
  if (!width || !height) return null;
  const rect = element.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;

  const transform = getComputedStyle(element).transform;
  let scale = 1;
  let rotation = 0;
  if (transform && transform !== "none") {
    const matrix = new DOMMatrixReadOnly(transform);
    scale = Math.hypot(matrix.a, matrix.b) || 1;
    rotation = Math.atan2(matrix.b, matrix.a);
  }

  const localX = (RIM_X - 0.5) * width * scale;
  const localY = (RIM_Y - 0.5) * height * scale;
  return {
    x: rect.left + rect.width / 2 + localX * Math.cos(rotation) - localY * Math.sin(rotation),
    y: rect.top + rect.height / 2 + localX * Math.sin(rotation) + localY * Math.cos(rotation),
    half: CUP_HALF * width * scale,
  };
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

    const program = createProgram(gl);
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
    let progress = 0;
    let frameHandle = 0;

    const draw = () => {
      const viewWidth = window.innerWidth;
      const viewHeight = window.innerHeight;
      // Supersample so the liquid's silhouette is smooth; capped so large
      // viewports do not pay for a huge ray-marching buffer.
      const target = Math.max(Math.min(window.devicePixelRatio || 1, 2), 1.5);
      const ratio = Math.min(target, Math.max(1, Math.sqrt(2500000 / (viewWidth * viewHeight))));
      const bufferWidth = Math.round(viewWidth * ratio);
      const bufferHeight = Math.round(viewHeight * ratio);

      if (canvas.width !== bufferWidth || canvas.height !== bufferHeight) {
        canvas.width = bufferWidth;
        canvas.height = bufferHeight;
        gl.viewport(0, 0, bufferWidth, bufferHeight);
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      const opacity = smoothstep(0, 0.05, progress) * (1 - smoothstep(0.86, 1, progress));
      const cup = measureCup();
      if (!cup || opacity <= 0.002) return;

      let count = 0;
      let minX = Infinity;
      let minY = Infinity;
      let minZ = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      let maxZ = -Infinity;

      const push = (x: number, y: number, z: number, radius: number, cream: number, stretch: number, ice: number) => {
        if (count >= MAX_BALLS || radius <= 0.6) return;
        const worldX = x - viewWidth / 2;
        const worldY = y - viewHeight / 2;
        const offset = count * 4;
        ballData[offset] = worldX;
        ballData[offset + 1] = worldY;
        ballData[offset + 2] = z;
        ballData[offset + 3] = radius;
        propData[offset] = cream;
        propData[offset + 1] = Math.max(1, stretch);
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

      const { x: rimX, y: rimY, half } = cup;

      // The pour itself: parcels of coffee released one after another, each
      // falling freely. Every parcel is stretched over the distance it travelled
      // since the previous one, so the pour reads as one continuous strand that
      // speeds up, thins out and breaks up further down.
      const parcels: { x: number; y: number; z: number; radius: number }[] = [];
      for (let index = 0; index < STREAM_COUNT; index += 1) {
        const age = progress - (FLOW_START + index * STREAM_STEP);
        if (age <= 0) continue;
        const drop = 0.5 * GRAVITY * age * age;
        const spread = Math.min(1, drop / 0.12);
        const taper = Math.min(1, age * 10);
        const thinning = Math.max(0.42, 1 - drop * 0.34) * (1 + 0.1 * Math.sin(index * 1.3));
        parcels.push({
          x: rimX + Math.sin(index * 0.35 + progress * 3) * half * 0.14 * spread,
          y: rimY + drop * viewHeight,
          z: Math.sin(index * 0.4 + progress * 1.6) * 24,
          radius: half * (0.42 - 0.18 * (index / (STREAM_COUNT - 1))) * taper * thinning,
        });
      }
      parcels.forEach((parcel, index) => {
        const above = parcels[index - 1];
        const gap = above ? Math.abs(above.y - parcel.y) : parcel.radius * 2;
        const stretch = Math.min(6, Math.max(1, gap / (1.45 * parcel.radius)));
        push(parcel.x, parcel.y, parcel.z, parcel.radius, 0, stretch, 0);
      });

      // Splash crown, flung droplets and ice cubes.
      const ballistic = (spec: ParticleSpec) => {
        const age = progress - spec.born;
        if (age <= 0) return;
        const life = 1 - age * 1.15;
        if (life <= 0) return;
        const y = rimY + spec.vy * viewHeight * age + 0.5 * GRAVITY * viewHeight * age * age;
        const x = rimX + spec.vx * half * age * 2.2;
        const verticalSpeed = spec.vy * viewHeight + GRAVITY * viewHeight * age;
        const speed = Math.hypot(spec.vx * half * 2.2, verticalSpeed);
        push(
          x,
          y,
          spec.z,
          spec.r * half * (0.55 + 0.45 * life),
          spec.cream,
          1 + Math.min(1.8, speed / (viewHeight * 0.9)),
          spec.ice,
        );
      };

      crown.forEach(ballistic);
      droplets.forEach(ballistic);
      iceCubes.forEach(ballistic);

      if (count === 0) return;

      gl.uniform2f(uniforms.res, bufferWidth, bufferHeight);
      gl.uniform2f(uniforms.view, viewWidth, viewHeight);
      gl.uniform1f(uniforms.focal, Math.max(viewWidth, viewHeight) * 0.9);
      gl.uniform1i(uniforms.count, count);
      gl.uniform4fv(uniforms.balls, ballData);
      gl.uniform4fv(uniforms.props, propData);
      gl.uniform1f(uniforms.opacity, opacity);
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

    const trigger = ScrollTrigger.create({
      trigger: ".hero",
      start: "35% top",
      end: "bottom top",
      onUpdate: (self) => {
        progress = self.progress;
        schedule();
      },
      onRefresh: (self) => {
        progress = self.progress;
        schedule();
      },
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
