precision mediump float;
varying vec4 vColor;
void main(void) {
  gl_FragColor = vColor;
  gl_FragColor.rgb *= gl_FragColor.a;
}