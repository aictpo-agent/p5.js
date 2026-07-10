precision mediump float;
precision mediump int;

uniform vec4 uMaterialColor;

void main() {
  gl_FragColor = uMaterialColor;
  gl_FragColor.rgb *= gl_FragColor.a;
}