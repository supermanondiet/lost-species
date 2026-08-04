// Floating-dust point shader. Dark, semi-transparent motes drifting over the cream field.
// Each particle has a phase + speed so the field never reads as a rigid grid.

export const dustVertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec2  uMouse;     // normalized parallax
  uniform float uDrift;

  attribute float aScale;
  attribute float aPhase;
  attribute float aSpeed;

  varying float vAlpha;

  void main() {
    vec3 p = position;

    // Slow organic drift (different per particle via phase/speed).
    float t = uTime * aSpeed;
    p.x += sin(t + aPhase) * uDrift;
    p.y += cos(t * 0.8 + aPhase * 1.3) * uDrift * 0.7;
    p.z += sin(t * 0.6 + aPhase * 0.7) * uDrift * 0.5;

    // Mouse parallax — closer particles (higher z) shift more.
    float depth = (p.z + 6.0) / 12.0;        // 0..1
    p.xy += uMouse * depth * 0.6;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    // Size attenuation + gentle twinkle.
    float twinkle = 0.7 + 0.3 * sin(uTime * 1.5 + aPhase * 4.0);
    gl_PointSize = uSize * aScale * uPixelRatio * twinkle * (1.0 / -mv.z);

    // Fade by depth so far motes recede into the haze.
    vAlpha = smoothstep(0.0, 0.35, depth) * 0.55 * twinkle;
  }
`;

export const dustFragment = /* glsl */ `
  precision mediump float;
  uniform vec3 uColor;
  varying float vAlpha;

  void main() {
    // Soft round mote with feathered edge.
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c);
    float mask = smoothstep(0.5, 0.12, d);
    if (mask < 0.01) discard;
    gl_FragColor = vec4(uColor, mask * vAlpha);
  }
`;
