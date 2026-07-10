precision mediump float;
precision mediump int;

uniform vec4 uMaterialColor;
uniform bool uUseLineColor;

varying vec4 vColor;

void main() {
  vec4 color = uUseLineColor ? vColor : uMaterialColor;
  gl_FragColor = vec4(color.rgb, 1.) * color.a;
}
