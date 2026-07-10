precision mediump float;
varying vec3 vVertexNormal;
void main(void) {
  gl_FragColor = vec4(vVertexNormal, 1.0);
  gl_FragColor.rgb *= gl_FragColor.a;
}