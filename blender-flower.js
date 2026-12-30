// Render the Blender peony as a transparent WebGL layer over the meadow.
const PeonyModel = (() => {
  const canvas = document.querySelector('#peony-model');
  const componentInfo = {
    5120: {bytes:1, read:'getInt8', signed:true},
    5121: {bytes:1, read:'getUint8'},
    5122: {bytes:2, read:'getInt16', signed:true},
    5123: {bytes:2, read:'getUint16'},
    5125: {bytes:4, read:'getUint32'},
    5126: {bytes:4, read:'getFloat32'}
  };
  const componentCount = {SCALAR:1, VEC2:2, VEC3:3, VEC4:4, MAT4:16};

  function readGlb(buffer) {
    const view = new DataView(buffer);
    if (view.getUint32(0, true) !== 0x46546c67 || view.getUint32(4, true) !== 2) {
      throw new Error('Expected a glTF 2.0 binary model.');
    }
    let offset = 12;
    let json;
    let binary;
    while (offset + 8 <= buffer.byteLength) {
      const length = view.getUint32(offset, true);
      const type = view.getUint32(offset + 4, true);
      const start = offset + 8;
      if (type === 0x4e4f534a) {
        json = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, start, length)));
      } else if (type === 0x004e4942) {
        binary = new Uint8Array(buffer, start, length);
      }
      offset = start + length;
    }
    if (!json || !binary || json.asset.version !== '2.0') {
      throw new Error('The flower model has an incomplete GLB container.');
    }
    return {json, binary};
  }

  function makeMatrix(node) {
    if (node.matrix) return new Float32Array(node.matrix);
    const [x, y, z, w] = node.rotation || [0, 0, 0, 1];
    const [sx, sy, sz] = node.scale || [1, 1, 1];
    const [tx, ty, tz] = node.translation || [0, 0, 0];
    const xx = x * x, yy = y * y, zz = z * z;
    const xy = x * y, xz = x * z, yz = y * z;
    const wx = w * x, wy = w * y, wz = w * z;
    return new Float32Array([
      (1 - 2 * (yy + zz)) * sx, 2 * (xy + wz) * sx, 2 * (xz - wy) * sx, 0,
      2 * (xy - wz) * sy, (1 - 2 * (xx + zz)) * sy, 2 * (yz + wx) * sy, 0,
      2 * (xz + wy) * sz, 2 * (yz - wx) * sz, (1 - 2 * (xx + yy)) * sz, 0,
      tx, ty, tz, 1
    ]);
  }

  function multiplyMatrices(a, b) {
    const out = new Float32Array(16);
    for (let column = 0; column < 4; column++) {
      for (let row = 0; row < 4; row++) {
        for (let k = 0; k < 4; k++) {
          out[column * 4 + row] += a[k * 4 + row] * b[column * 4 + k];
        }
      }
    }
    return out;
  }

  function createRenderer(scene, gl, json, binary) {
    const vertexSource = `#version 300 es
      precision highp float;
      layout(location=0) in vec3 position;
      layout(location=1) in vec3 normal;
      layout(location=2) in vec2 uv;
      layout(location=3) in vec4 color;
      layout(location=4) in vec4 detailColor;
      layout(location=5) in vec3 positionDelta;
      layout(location=6) in vec3 normalDelta;
      uniform mat4 nodeMatrix;
      uniform float time;
      uniform float aspect;
      uniform float pointerX;
      uniform float pointerY;
      uniform float morphWeight;
      uniform vec3 sheenColor;
      uniform float sheenRoughness;
      out vec3 vNormal;
      out vec2 vUv;
      out vec4 vColor;
      out vec4 vDetailColor;
      out vec3 vView;
      void main() {
        float scale = 0.84 * min(1.0, aspect / 0.70);
        float yaw = pointerX * 0.18 + sin(time * 0.22) * 0.025;
        float tilt = pointerY * 0.055 + sin(time * 0.34) * 0.008;
        vec3 p = (nodeMatrix * vec4(position + positionDelta * morphWeight, 1.0)).xyz * scale;
        vec3 n = mat3(nodeMatrix) * (normal + normalDelta * morphWeight);
        float cy = cos(yaw), sy = sin(yaw);
        p.xz = mat2(cy, -sy, sy, cy) * p.xz;
        n.xz = mat2(cy, -sy, sy, cy) * n.xz;
        float ct = cos(tilt), st = sin(tilt);
        p.xy = mat2(ct, -st, st, ct) * p.xy;
        n.xy = mat2(ct, -st, st, ct) * n.xy;
        p.x += sin(time * 0.7) * 0.018 * p.y;
        vec3 view = p - vec3(0.0, 1.42, 7.4);
        float f = 1.0 / tan(radians(38.0) * 0.5);
        float nearClip = 0.1, farClip = 100.0;
        float w = -view.z;
        gl_Position = vec4(view.x * f / aspect, view.y * f,
          -(farClip + nearClip) / (farClip - nearClip) * view.z
          - (2.0 * farClip * nearClip) / (farClip - nearClip), w);
        vNormal = normalize(n);
        vUv = uv;
        vColor = color;
        vDetailColor = detailColor;
        vView = -view;
      }`;
    const fragmentSource = `#version 300 es
      precision highp float;
      in vec3 vNormal;
      in vec2 vUv;
      in vec4 vColor;
      in vec4 vDetailColor;
      in vec3 vView;
      uniform sampler2D baseTexture;
      uniform vec4 baseColor;
      uniform float hasTexture;
      uniform float alphaMode;
      uniform float alphaCutoff;
      uniform vec3 sheenColor;
      uniform float sheenRoughness;
      out vec4 outputColor;
      void main() {
        vec4 texel = mix(vec4(1.0), texture(baseTexture, vUv), hasTexture);
        vec4 material = texel * vColor * baseColor;
        float alpha = alphaMode < 0.5 ? 1.0 : material.a;
        if (alphaMode > 1.5 && alpha < alphaCutoff) discard;
        if (alpha < 0.01) discard;
        vec3 N = normalize(gl_FrontFacing ? vNormal : -vNormal);
        vec3 L = normalize(vec3(-0.35, 0.82, 0.72));
        vec3 V = normalize(vView);
        vec3 H = normalize(L + V);
        float diffuse = max(dot(N, L), 0.0);
        float specular = pow(max(dot(N, H), 0.0), 28.0) * 0.12;
        float grazing = pow(1.0 - max(dot(N, V), 0.0), mix(1.6, 3.2, sheenRoughness));
        vec3 pigment = mix(vec3(1.0), vDetailColor.rgb, 0.64);
        pigment *= mix(vec3(1.0), sheenColor, 0.16);
        vec3 lit = material.rgb * pigment * (0.48 + diffuse * 0.58) + specular;
        lit += sheenColor * grazing * 0.38;
        lit = pow(max(lit, vec3(0.0)), vec3(1.0 / 2.2));
        outputColor = vec4(lit, alpha);
      }`;

    function compile(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const message = gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        throw new Error(message || 'Could not compile the peony shader.');
      }
      return shader;
    }

    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSource));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) || 'Could not link the peony shader.');
    }

    const locations = {
      nodeMatrix: gl.getUniformLocation(program, 'nodeMatrix'),
      time: gl.getUniformLocation(program, 'time'),
      aspect: gl.getUniformLocation(program, 'aspect'),
      pointerX: gl.getUniformLocation(program, 'pointerX'),
      pointerY: gl.getUniformLocation(program, 'pointerY'),
      morphWeight: gl.getUniformLocation(program, 'morphWeight'),
      sheenColor: gl.getUniformLocation(program, 'sheenColor'),
      sheenRoughness: gl.getUniformLocation(program, 'sheenRoughness'),
      baseColor: gl.getUniformLocation(program, 'baseColor'),
      hasTexture: gl.getUniformLocation(program, 'hasTexture'),
      alphaMode: gl.getUniformLocation(program, 'alphaMode'),
      alphaCutoff: gl.getUniformLocation(program, 'alphaCutoff')
    };

    function accessor(index) {
      const item = json.accessors[index];
      const bufferView = json.bufferViews[item.bufferView];
      const info = componentInfo[item.componentType];
      const width = componentCount[item.type];
      const stride = bufferView.byteStride || info.bytes * width;
      const dataView = new DataView(binary.buffer, binary.byteOffset, binary.byteLength);
      const values = new Float32Array(item.count * width);
      const read = dataView[info.read].bind(dataView);
      for (let row = 0; row < item.count; row++) {
        for (let column = 0; column < width; column++) {
          const offset = bufferView.byteOffset + (item.byteOffset || 0) +
            row * stride + column * info.bytes;
          let value = read(offset, true);
          if (item.normalized && info.signed) value = Math.max(-1, value / (2 ** (info.bytes * 8 - 1) - 1));
          else if (item.normalized && item.componentType !== 5126) value /= 2 ** (info.bytes * 8) - 1;
          values[row * width + column] = value;
        }
      }
      return {values, width};
    }

    const white = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, white);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));

    async function loadTexture(image) {
      const view = json.bufferViews[image.bufferView];
      const bytes = binary.subarray(view.byteOffset, view.byteOffset + view.byteLength);
      const bitmap = await createImageBitmap(new Blob([bytes], {type:image.mimeType}));
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      bitmap.close();
      return texture;
    }

    async function buildMeshes() {
      const images = await Promise.all((json.images || []).map(loadTexture));
      const textures = json.textures || [];
      const meshes = [];

      function addNode(index, parentMatrix) {
        const node = json.nodes[index];
        const worldMatrix = multiplyMatrices(parentMatrix, makeMatrix(node));
        if (node.mesh !== undefined && node.name !== 'GroundPreviewOnly') {
          const mesh = json.meshes[node.mesh];
          for (const primitive of mesh.primitives) {
            if ((primitive.mode ?? 4) !== 4) throw new Error('The peony must use triangle meshes.');
            const attrs = primitive.attributes;
            const positions = accessor(attrs.POSITION).values;
            const normals = accessor(attrs.NORMAL).values;
            const uvs = attrs.TEXCOORD_0 === undefined
              ? new Float32Array(positions.length / 3 * 2)
              : accessor(attrs.TEXCOORD_0).values;
            const colors = attrs.COLOR_0 === undefined
              ? null
              : accessor(attrs.COLOR_0);
            const detailColors = attrs.COLOR_1 === undefined
              ? null
              : accessor(attrs.COLOR_1);
            const morph = primitive.targets?.[0];
            const positionDelta = morph?.POSITION === undefined
              ? new Float32Array(positions.length)
              : accessor(morph.POSITION).values;
            const normalDelta = morph?.NORMAL === undefined
              ? new Float32Array(normals.length)
              : accessor(morph.NORMAL).values;
            const vao = gl.createVertexArray();
            gl.bindVertexArray(vao);

            function bindAttribute(location, values, size) {
              const buffer = gl.createBuffer();
              gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
              gl.bufferData(gl.ARRAY_BUFFER, values, gl.STATIC_DRAW);
              gl.enableVertexAttribArray(location);
              gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
            }

            bindAttribute(0, positions, 3);
            bindAttribute(1, normals, 3);
            bindAttribute(2, uvs, 2);
            function bindColor(location, source) {
              if (!source) {
                bindAttribute(location, new Float32Array(positions.length / 3 * 4).fill(1), 4);
                return;
              }
              const padded = new Float32Array(positions.length / 3 * 4);
              for (let i = 0; i < positions.length / 3; i++) {
                padded.set(source.values.subarray(i * source.width, i * source.width + source.width), i * 4);
                if (source.width === 3) padded[i * 4 + 3] = 1;
              }
              bindAttribute(location, padded, 4);
            }
            bindColor(3, colors);
            bindColor(4, detailColors);
            bindAttribute(5, positionDelta, 3);
            bindAttribute(6, normalDelta, 3);

            const indexData = accessor(primitive.indices);
            const rawIndices = json.accessors[primitive.indices];
            const indexType = rawIndices.componentType === 5125 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
            const indices = rawIndices.componentType === 5125
              ? new Uint32Array(indexData.values)
              : new Uint16Array(indexData.values);
            const indexBuffer = gl.createBuffer();
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
            gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

            const material = json.materials[primitive.material] || {};
            const pbr = material.pbrMetallicRoughness || {};
            const textureInfo = pbr.baseColorTexture;
            const texture = textureInfo
              ? images[textures[textureInfo.index].source]
              : white;
            const modes = {OPAQUE:0, BLEND:1, MASK:2};
            meshes.push({
              vao,
              count:indices.length,
              indexType,
              worldMatrix,
              texture,
              baseColor:pbr.baseColorFactor || [1, 1, 1, 1],
              alphaMode:modes[material.alphaMode || 'OPAQUE'],
              alphaCutoff:material.alphaCutoff ?? 0.5,
              sheenColor:material.extensions?.KHR_materials_sheen?.sheenColorFactor || [0.35, 0.3, 0.25],
              sheenRoughness:material.extensions?.KHR_materials_sheen?.sheenRoughnessFactor ?? 0.5
            });
          }
        }
        for (const child of node.children || []) addNode(child, worldMatrix);
      }

      const identity = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
      const rootNodes = json.scenes[json.scene || 0].nodes;
      rootNodes.forEach(index => addNode(index, identity));
      if (!meshes.length) throw new Error('No peony meshes were found in the GLB.');
      return meshes;
    }

    return buildMeshes().then(meshes => ({
      draw(time, pointer) {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
        const height = Math.max(1, Math.round(canvas.clientHeight * dpr));
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }
        const aspect = canvas.clientWidth / Math.max(canvas.clientHeight, 1);
        const grow = scene.flower.grow ?? 1;
        const morphWeight = Math.max(0, Math.min(1, 1 - (scene.flower.bloom ?? 1)));
        gl.viewport(0, 0, width, height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        if (grow <= 0.001) return;
        gl.useProgram(program);
        gl.uniform1f(locations.time, time);
        gl.uniform1f(locations.aspect, aspect);
        gl.uniform1f(locations.pointerX, pointer.x);
        gl.uniform1f(locations.pointerY, pointer.y);
        gl.uniform1f(locations.morphWeight, morphWeight);
        gl.activeTexture(gl.TEXTURE0);
        gl.enable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.disable(gl.CULL_FACE);
        for (const mesh of meshes) {
          gl.bindVertexArray(mesh.vao);
          gl.uniformMatrix4fv(locations.nodeMatrix, false, mesh.worldMatrix);
          gl.uniform4fv(locations.baseColor, mesh.baseColor);
          gl.uniform1f(locations.hasTexture, mesh.texture === white ? 0 : 1);
          gl.uniform1f(locations.alphaMode, mesh.alphaMode);
          gl.uniform1f(locations.alphaCutoff, mesh.alphaCutoff);
          gl.uniform3fv(locations.sheenColor, mesh.sheenColor);
          gl.uniform1f(locations.sheenRoughness, mesh.sheenRoughness);
          gl.bindTexture(gl.TEXTURE_2D, mesh.texture);
          gl.drawElements(gl.TRIANGLES, mesh.count, mesh.indexType, 0);
        }
        canvas.style.opacity = String(Math.min(1, grow));
      }
    }));
  }

  async function attach(scene) {
    if (!canvas) throw new Error('The peony canvas is missing.');
    const gl = canvas.getContext('webgl2', {alpha:true, antialias:true, premultipliedAlpha:false});
    if (!gl) throw new Error('WebGL 2 is unavailable.');
    const response = await fetch('assets/flower-model.glb');
    if (!response.ok) throw new Error(`Could not load the peony model (${response.status}).`);
    const {json, binary} = readGlb(await response.arrayBuffer());
    const renderer = await createRenderer(scene, gl, json, binary);
    const pointer = {x:0,y:0};
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reducedMotion) {
      window.addEventListener('pointermove', event => {
        pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
        pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
      }, {passive:true});
    }
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      scene.flower.visible = true;
      document.documentElement.classList.remove('peony-model-ready');
      console.error('WebGL context lost; restoring the procedural flower.');
    }, {once:true});
    scene.flower.visible = false;
    document.documentElement.classList.add('peony-model-ready');
    const start = performance.now();
    function frame(now) {
      if (document.documentElement.classList.contains('gpu-active')) {
        renderer.draw(reducedMotion ? 0 : (now - start) / 1000, reducedMotion ? {x:0,y:0} : pointer);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  return {attach};
})();

window.PeonyModel = PeonyModel;
