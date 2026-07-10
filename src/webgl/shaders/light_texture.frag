precision mediump float;

uniform vec4 uMaterialColor;
uniform sampler2D uSampler;
uniform bool isTexture;
uniform vec4 uTint;

varying highp vec2 vVertTexCoord;
varying vec3 vDiffuseColor;
varying vec3 vSpecularColor;

void main(void) {
  gl_FragColor = isTexture ? texture2D(uSampler, vVertTexCoord) * (uTint / 255.0) : uMaterialColor;
  gl_FragColor.rgb = gl_FragColor.rgb * vDiffuseColor + vSpecularColor;
}