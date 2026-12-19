"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";

/* Hero illustration whose flag waves behind the people.
   The plain image is always there; a WebGL canvas with the same picture fades in on top of it.
   flag-layer.webp: the flag with the area behind the people filled in.
   flag-mask.webp: red = people (never move), green = flag (gets light and shade). */
const VERT = "attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x+1.,1.-p.y)/2.;gl_Position=vec4(p,0.,1.);}";
const FRAG = `precision highp float;varying vec2 u;uniform sampler2D photo,flag,mask;uniform float t;
void main(){
  float a=u.x*13.-t*2.1, b=u.x*23.-t*3.3+u.y*4.;
  float size=mix(.011,.021,smoothstep(.35,1.,u.x));        /* waves grow towards the free end */
  float hold=1.-smoothstep(.8,.88,u.y);                    /* keeps the ground shadow still */
  vec2 f=vec2(u.x+.0025*sin(b)*hold*smoothstep(0.,.03,u.x)*smoothstep(1.,.97,u.x), u.y+(sin(a)+.3*sin(b))*size*hold);
  vec3 c=texture2D(flag,f).rgb;
  c*=1.+(cos(a)+.35*cos(b))*.085*texture2D(mask,f).g;      /* light on one side of each wave, shade on the other */
  gl_FragColor=vec4(mix(c,texture2D(photo,u).rgb,texture2D(mask,u).r),1.);
}`;

const load = (src: string) => new Promise<HTMLImageElement>((done, fail) => { const i = new window.Image(); i.onload = () => done(i); i.onerror = fail; i.src = src; });

export function FlagHero({ alt }: { alt: string }) {
  const box = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const canvas = view.current, photo = box.current?.querySelector("img");
    if (!canvas || !photo || still.matches) return;
    let gl: WebGLRenderingContext | null = null, frame = 0, gone = false, seen = true;
    let at: WebGLUniformLocation | null = null;
    const draw = (now: number) => { if (!gl) return; gl.uniform1f(at, now / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); canvas.style.opacity = "1"; frame = requestAnimationFrame(draw); };
    const sync = () => { cancelAnimationFrame(frame); if (gl && seen && !still.matches) frame = requestAnimationFrame(draw); };
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); });
    /* Without the context the canvas is blank, so show the plain image again. */
    const lost = () => { cancelAnimationFrame(frame); gl = null; canvas.style.opacity = "0"; };
    const motion = () => { if (still.matches) canvas.style.opacity = "0"; sync(); };

    Promise.all([photo.decode().then(() => photo), load("/art/flag-layer.webp"), load("/art/flag-mask.webp")]).then((images) => {
      if (gone) return;
      const g = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false });
      if (!g) return;
      const program = g.createProgram()!;
      ([[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]] as const).forEach(([type, code]) => { const s = g.createShader(type)!; g.shaderSource(s, code); g.compileShader(s); g.attachShader(program, s); });
      g.linkProgram(program);
      if (!g.getProgramParameter(program, g.LINK_STATUS)) return;
      g.useProgram(program);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      const p = g.getAttribLocation(program, "p"); g.enableVertexAttribArray(p); g.vertexAttribPointer(p, 2, g.FLOAT, false, 0, 0);
      images.forEach((image, i) => {
        g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture());
        for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v);
        g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, image);
        g.uniform1i(g.getUniformLocation(program, ["photo", "flag", "mask"][i]), i);
      });
      at = g.getUniformLocation(program, "t"); gl = g;
      watch.observe(canvas);
    }).catch(() => { /* the plain image stays */ });

    canvas.addEventListener("webglcontextlost", lost);
    still.addEventListener("change", motion);
    return () => { gone = true; cancelAnimationFrame(frame); watch.disconnect(); canvas.removeEventListener("webglcontextlost", lost); still.removeEventListener("change", motion); };
  }, []);
  return (
    <div className="lp-photo" ref={box}>
      <Image src="/art/india-unity-portal.png" alt={alt} width={1586} height={992} sizes="(max-width:1000px) 100vw, 65vw" priority />
      <canvas ref={view} width={1586} height={992} aria-hidden />
    </div>
  );
}
