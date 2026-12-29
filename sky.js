// Live sky: soft clouds drawn on the graphics card. They part around the pointer.
{
  const canvas = document.querySelector("#sky");
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vertex = "attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }";
  const fragment = `
    precision highp float;
    uniform vec2 size; uniform vec2 mouse; uniform float time; uniform float scroll;
    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
    }
    float fbm(vec2 p) {
      float v = 0.0, a = 0.5;
      for (int i = 0; i < 5; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= 0.5; }
      return v;
    }
    void main() {
      vec2 uv = gl_FragCoord.xy / size;
      vec2 p = (gl_FragCoord.xy - 0.5 * size) / size.y;
      vec2 away = p - mouse;
      float near = exp(-dot(away, away) * 9.0);
      p -= away * near * 0.55;
      vec2 q = p * vec2(1.7, 2.5) + vec2(time * 0.035, -scroll * 0.7);
      float warp = fbm(q + vec2(0.0, time * 0.02));
      float body = fbm(q + warp * 1.1);
      float lit = fbm(q + warp * 1.1 + vec2(0.08, 0.14));
      float cloud = smoothstep(0.46, 0.78, body - near * 0.22);
      vec3 air = mix(vec3(0.231, 0.259, 0.314), vec3(0.051, 0.059, 0.078), smoothstep(0.0, 1.0, uv.y));
      vec3 puff = mix(vec3(0.200, 0.227, 0.278), vec3(0.490, 0.529, 0.604), clamp(0.55 + (body - lit) * 3.5, 0.0, 1.0));
      gl_FragColor = vec4(mix(air, puff, cloud * 0.94), 1.0);
    }`;
  const start = () => {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { canvas.hidden = true; return; }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, "p");
    gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
    const at = Object.fromEntries(["size", "mouse", "time", "scroll"].map((n) => [n, gl.getUniformLocation(program, n)]));
    const goal = { x: 5, y: 5 }, now = { x: 5, y: 5 };
    addEventListener("pointermove", (e) => {
      goal.x = (e.clientX - innerWidth / 2) / innerHeight;
      goal.y = (innerHeight / 2 - e.clientY) / innerHeight;
      if (now.x > 4) { now.x = goal.x; now.y = goal.y; }
    });
    const paint = (ms) => {
      now.x += (goal.x - now.x) * 0.07; now.y += (goal.y - now.y) * 0.07;
      gl.uniform2f(at.size, canvas.width, canvas.height);
      gl.uniform2f(at.mouse, now.x, now.y);
      gl.uniform1f(at.time, ms / 1000 + 40);
      gl.uniform1f(at.scroll, scrollY / innerHeight * 0.35);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const resize = () => {
      // Clouds are soft, so half size looks the same and stays light on phones.
      canvas.width = Math.min(960, Math.ceil(innerWidth * 0.5));
      canvas.height = Math.ceil(canvas.width * innerHeight / innerWidth);
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (calm) paint(0);
    };
    resize();
    addEventListener("resize", resize);
    if (calm) return;
    let last = 0;
    const loop = (ms) => { if (ms - last > 30) { last = ms; paint(ms); } requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  };
  if (gl) start(); else canvas.hidden = true;
}
