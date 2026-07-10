//Retained Mode. The default mode for rendering 3D primitives
//in WEBGL.
'use strict';

var p5 = require('../core/main');

var hashCount = 0;
/**
 * _initBufferDefaults
 * @private
 * @description initializes buffer defaults. runs each time a new geometry is
 * registered
 * @param  {String} gId  key of the geometry object
 */
p5.RendererGL.prototype._initBufferDefaults = function(gId) {
  this._freeBuffers(gId);

  //@TODO remove this limit on hashes in gHash
  hashCount++;
  if (hashCount > 1000) {
    var key = Object.keys(this.gHash)[0];
    delete this.gHash[key];
    hashCount--;
  }

  //create a new entry in our gHash
  this.gHash[gId] = {};
};

p5.RendererGL.prototype._freeBuffers = function(gId) {
  var geometry = this.gHash[gId];
  if (!geometry) {
    return;
  }

  delete this.gHash[gId];
  hashCount--;

  var gl = this.GL;
  geometry.vertexBuffer && gl.deleteBuffer(geometry.vertexBuffer);
  geometry.normalBuffer && gl.deleteBuffer(geometry.normalBuffer);
  geometry.lineNormalBuffer && gl.deleteBuffer(geometry.lineNormalBuffer);
  geometry.uvBuffer && gl.deleteBuffer(geometry.uvBuffer);
  geometry.indexBuffer && gl.deleteBuffer(geometry.indexBuffer);
  geometry.lineVertexBuffer && gl.deleteBuffer(geometry.lineVertexBuffer);
};
/**
 * createBuffers description
 * @private
 * @param  {String} gId    key of the geometry object
 * @param  {p5.Geometry}  obj contains geometry data
 */
p5.RendererGL.prototype.createBuffers = function(gId, obj) {
  var gl = this.GL;
  //initialize the gl buffers for our geom groups
  this._initBufferDefaults(gId);

  var geometry = this.gHash[gId];

  geometry.numberOfItems = obj.faces.length * 3;
  geometry.lineVertexCount = obj.lineVertices.length;

  // Buffer creation is driven by the geometry's own data, NOT by whichever
  // shader happens to be current when the geometry is first cached. Creating
  // buffers based on the current shader's attributes means a geometry cached
  // while a shader lacking (e.g.) aNormal/aTexCoord is active would never get
  // a normal/uv buffer, and would then render incorrectly once a shader that
  // does use those attributes draws it. See HOME-200. Attributes are enabled
  // per-draw in drawBuffers(), against the shader actually in use there.

  // stroke line vertex positions
  geometry.lineVertexBuffer = gl.createBuffer();
  this._bindBuffer(
    geometry.lineVertexBuffer,
    gl.ARRAY_BUFFER,
    this._flatten(obj.lineVertices),
    Float32Array,
    gl.STATIC_DRAW
  );

  // stroke line directions
  geometry.lineNormalBuffer = gl.createBuffer();
  this._bindBuffer(
    geometry.lineNormalBuffer,
    gl.ARRAY_BUFFER,
    this._flatten(obj.lineNormals),
    Float32Array,
    gl.STATIC_DRAW
  );

  // fill vertex positions
  geometry.vertexBuffer = gl.createBuffer();
  this._bindBuffer(
    geometry.vertexBuffer,
    gl.ARRAY_BUFFER,
    this._vToNArray(obj.vertices),
    Float32Array,
    gl.STATIC_DRAW
  );

  // allocate space for faces
  geometry.indexBuffer = gl.createBuffer();
  this._bindBuffer(
    geometry.indexBuffer,
    gl.ELEMENT_ARRAY_BUFFER,
    this._flatten(obj.faces),
    Uint16Array,
    gl.STATIC_DRAW
  );

  // fill vertex normals
  geometry.normalBuffer = gl.createBuffer();
  this._bindBuffer(
    geometry.normalBuffer,
    gl.ARRAY_BUFFER,
    this._vToNArray(obj.vertexNormals),
    Float32Array,
    gl.STATIC_DRAW
  );

  // fill texture coordinates
  geometry.uvBuffer = gl.createBuffer();
  this._bindBuffer(
    geometry.uvBuffer,
    gl.ARRAY_BUFFER,
    this._flatten(obj.uvs),
    Float32Array,
    gl.STATIC_DRAW
  );

  return geometry;
};

/**
 * Draws buffers given a geometry key ID
 * @private
 * @param  {String} gId     ID in our geom hash
 * @chainable
 */
p5.RendererGL.prototype.drawBuffers = function(gId) {
  var gl = this.GL;
  var geometry = this.gHash[gId];

  if (this._doStroke && geometry.lineVertexCount > 0) {
    var strokeShader = this._getRetainedStrokeShader();
    this._setStrokeUniforms(strokeShader);

    // bind the stroke shader's 'aPosition' buffer
    if (geometry.lineVertexBuffer && strokeShader.attributes.aPosition) {
      this._bindBuffer(geometry.lineVertexBuffer, gl.ARRAY_BUFFER);
      strokeShader.enableAttrib(
        strokeShader.attributes.aPosition.location,
        3,
        gl.FLOAT,
        false,
        0,
        0
      );
    }

    // bind the stroke shader's 'aDirection' buffer
    if (geometry.lineNormalBuffer && strokeShader.attributes.aDirection) {
      this._bindBuffer(geometry.lineNormalBuffer, gl.ARRAY_BUFFER);
      strokeShader.enableAttrib(
        strokeShader.attributes.aDirection.location,
        4,
        gl.FLOAT,
        false,
        0,
        0
      );
    }

    this._applyColorBlend(this.curStrokeColor);
    this._drawArrays(gl.TRIANGLES, gId);
    strokeShader.unbindShader();
  }

  if (this._doFill !== false) {
    var fillShader = this._getRetainedFillShader();
    this._setFillUniforms(fillShader);

    // bind the fill shader's 'aPosition' buffer
    if (geometry.vertexBuffer && fillShader.attributes.aPosition) {
      //vertex position buffer
      this._bindBuffer(geometry.vertexBuffer, gl.ARRAY_BUFFER);
      fillShader.enableAttrib(
        fillShader.attributes.aPosition.location,
        3,
        gl.FLOAT,
        false,
        0,
        0
      );
    }

    if (geometry.indexBuffer) {
      //vertex index buffer
      this._bindBuffer(geometry.indexBuffer, gl.ELEMENT_ARRAY_BUFFER);
    }

    // bind the fill shader's 'aNormal' buffer
    if (geometry.normalBuffer && fillShader.attributes.aNormal) {
      this._bindBuffer(geometry.normalBuffer, gl.ARRAY_BUFFER);
      fillShader.enableAttrib(
        fillShader.attributes.aNormal.location,
        3,
        gl.FLOAT,
        false,
        0,
        0
      );
    }

    // bind the fill shader's 'aTexCoord' buffer
    if (geometry.uvBuffer && fillShader.attributes.aTexCoord) {
      // uv buffer
      this._bindBuffer(geometry.uvBuffer, gl.ARRAY_BUFFER);
      fillShader.enableAttrib(
        fillShader.attributes.aTexCoord.location,
        2,
        gl.FLOAT,
        false,
        0,
        0
      );
    }

    this._applyColorBlend(this.curFillColor);
    this._drawElements(gl.TRIANGLES, gId);
    fillShader.unbindShader();
  }
  return this;
};

/**
 * Calls drawBuffers() with a scaled model/view matrix.
 *
 * This is used by various 3d primitive methods (in primitives.js, eg. plane,
 * box, torus, etc...) to allow caching of un-scaled geometries. Those
 * geometries are generally created with unit-length dimensions, cached as
 * such, and then scaled appropriately in this method prior to rendering.
 *
 * @private
 * @method drawBuffersScaled
 * @param {String} gId     ID in our geom hash
 * @param {Number} scaleX  the amount to scale in the X direction
 * @param {Number} scaleY  the amount to scale in the Y direction
 * @param {Number} scaleZ  the amount to scale in the Z direction
 */
p5.RendererGL.prototype.drawBuffersScaled = function(
  gId,
  scaleX,
  scaleY,
  scaleZ
) {
  var uMVMatrix = this.uMVMatrix.copy();
  try {
    this.uMVMatrix.scale(scaleX, scaleY, scaleZ);
    this.drawBuffers(gId);
  } finally {
    this.uMVMatrix = uMVMatrix;
  }
};

p5.RendererGL.prototype._drawArrays = function(drawMode, gId) {
  this.GL.drawArrays(drawMode, 0, this.gHash[gId].lineVertexCount);
  this._pixelsState._pixelsDirty = true;
  return this;
};

p5.RendererGL.prototype._drawElements = function(drawMode, gId) {
  this.GL.drawElements(
    drawMode,
    this.gHash[gId].numberOfItems,
    this.GL.UNSIGNED_SHORT,
    0
  );
  this._pixelsState._pixelsDirty = true;
};

p5.RendererGL.prototype._drawPoints = function(vertices, vertexBuffer) {
  var gl = this.GL;
  var pointShader = this._getImmediatePointShader();
  this._setPointUniforms(pointShader);

  this._bindBuffer(
    vertexBuffer,
    gl.ARRAY_BUFFER,
    this._vToNArray(vertices),
    Float32Array,
    gl.STATIC_DRAW
  );

  pointShader.enableAttrib(
    pointShader.attributes.aPosition.location,
    3,
    gl.FLOAT,
    false,
    0,
    0
  );

  gl.drawArrays(gl.Points, 0, vertices.length);

  pointShader.unbindShader();
  this._pixelsState._pixelsDirty = true;
};

module.exports = p5.RendererGL;
