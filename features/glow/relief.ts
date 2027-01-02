/** How the sheet looks at one moment. */
export interface View {
  /** From 0, no light at all, to 1, just after the lamp went out. */
  readonly shine: number
  /** From 0, flat on the paper, to 1, standing out of it. */
  readonly rise: number
  /** From where the visitor looks. In the middle both are 0. */
  readonly x: number
  readonly y: number
}

const corners =
  "attribute vec2 corner; varying vec2 at; void main() { at = corner; gl_Position = vec4(corner.x * 2. - 1., 1. - corner.y * 2., 0., 1.); }"

/*
 * `relief.webp` holds three grey pictures: on the left how bright each place shines, and on the right, half as large,
 * how high it stands above how its light spreads. For every point of the canvas, the eye looks down from the highest
 * place until it meets the surface. This is why near parts cover far ones when the visitor moves.
 */
const light = `
precision highp float;
varying vec2 at;
uniform sampler2D relief;
uniform vec2 eye;
uniform float shine;
uniform float rise;

// The part of the sheet that shines, measured on the photo of the piece.
const vec2 START = vec2(130. / 770., 190. / 1100.);
const vec2 SIZE = vec2(510. / 770., 720. / 1100.);
const int STEPS = 44;

float isInside(vec2 place) {
  vec2 inside = step(vec2(0.), place) * step(place, vec2(1.));
  return inside.x * inside.y;
}
float brightness(vec2 place) { return texture2D(relief, vec2(place.x * 2. / 3., place.y)).r * isInside(place); }
vec2 onTheRight(vec2 place) { return vec2((2. + clamp(place.x, .002, .998)) / 3., clamp(place.y, .002, .998) * .5); }
float height(vec2 place) { return texture2D(relief, onTheRight(place)).r * isInside(place); }
float halo(vec2 place) { return texture2D(relief, onTheRight(place) + vec2(0., .5)).r; }

// What is higher is nearer. It looks larger, and moves more.
vec2 under(vec2 place, float high) {
  return mix(place, vec2(.5, .55), high * rise * .06) + eye * high * rise;
}

float grain(vec2 place) {
  vec2 cell = floor(place * vec2(680., 960.));
  return fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453) - .5;
}

vec3 glowing(float amount) {
  vec3 colour = mix(vec3(0.), vec3(.01, .15, .12), smoothstep(0., .16, amount));
  colour = mix(colour, vec3(.07, .47, .31), smoothstep(.16, .40, amount));
  colour = mix(colour, vec3(.38, .91, .55), smoothstep(.40, .68, amount));
  return mix(colour, vec3(.86, 1., .80), smoothstep(.68, 1.05, amount));
}

void main() {
  vec2 place = (at - START) / SIZE;
  // Nothing stands far outside of the picture, so there is nothing to look for.
  vec2 far = abs(place - .5);
  float high = max(far.x, far.y) < .62 ? 1. : 0.;
  for (int i = 0; i < STEPS; i++) {
    if (height(under(place, high)) >= high) break;
    high -= 1. / float(STEPS);
  }
  float above = high + 1. / float(STEPS);
  for (int i = 0; i < 5; i++) {
    float middle = (high + above) * .5;
    if (height(under(place, middle)) >= middle) high = middle; else above = middle;
  }
  high = max(high, 0.);
  vec2 hit = under(place, high);
  // The sides of a shape lose themselves in the dark below. Its front stays clear, above all where it is a word.
  // A little further along the same look, a side goes up steeply, and a front does not.
  float side = smoothstep(.02, .12, height(under(place, high - .1)) - high) * rise;
  float amount = mix(brightness(hit), .08 + .26 * high, side) * (1. + .14 * grain(hit));
  amount += halo(under(place, .4)) * .45 * smoothstep(.0, .12, at.x) * smoothstep(1., .88, at.x);
  vec3 colour = glowing(amount * shine) * smoothstep(0., .12, shine);
  gl_FragColor = vec4(colour, max(colour.r, max(colour.g, colour.b)));
}`

/** Draws the relief from any side. Undefined where the graphics chip cannot do that. */
export function createRelief(gl: WebGLRenderingContext, picture: TexImageSource) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, corners],
    [gl.FRAGMENT_SHADER, light],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
  gl.useProgram(program)

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, "corner")
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
    gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE)
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, picture)

  const [eye, shineOf, riseOf] = ["eye", "shine", "rise"].map((name) => gl.getUniformLocation(program, name))
  return ({ shine, rise, x, y }: View) => {
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    gl.uniform2f(eye ?? null, x, y)
    gl.uniform1f(shineOf ?? null, shine)
    gl.uniform1f(riseOf ?? null, rise)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
}
