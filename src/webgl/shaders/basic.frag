precision mediump float;
uniform vec4 uMaterialColor;
void main(void) {
  gl_FragColor = uMaterialColor;
  gl_FragColor.rgb *= gl_FragColor.a;
}