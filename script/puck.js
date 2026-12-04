const Module = require("module")
const path = require("path")

const root = path.resolve(__dirname, "..")
const mapped = {
  "@jscad/modeling": path.join(root, "packages/modeling"),
  "@jscad/array-utils": path.join(root, "packages/utils/array-utils"),
  "@jscad/io-utils": path.join(root, "packages/io/io-utils")
}
const resolveFilename = Module._resolveFilename
Module._resolveFilename = function (request, parent, isMain, options) {
  if (Object.prototype.hasOwnProperty.call(mapped, request)) {
    return resolveFilename.call(this, mapped[request], parent, isMain, options)
  }
  return resolveFilename.call(this, request, parent, isMain, options)
}

const modeling = require("../packages/modeling")
const deserializerPath = require.resolve("../packages/io/dxf-deserializer/index.js")

const dxf = (body) => `0\nSECTION\n2\nENTITIES\n${body}0\nENDSEC\n0\nEOF\n`

const circle = (cx, cy, cz, r, thick, nx, ny, nz) => {
  let src = `0\nCIRCLE\n10\n${cx}\n20\n${cy}\n30\n${cz}\n40\n${r}\n`
  if (thick !== undefined) src += `39\n${thick}\n`
  if (nx !== undefined) src += `210\n${nx}\n220\n${ny}\n230\n${nz}\n`
  return src
}

const read = (name, body) => {
  delete require.cache[deserializerPath]
  const deserializer = require(deserializerPath)
  try {
    const loaded = deserializer.deserialize({ output: "geometry" }, dxf(body))
    const shape = (Array.isArray(loaded) ? loaded : [loaded]).filter(Boolean)[0]
    const volume = modeling.measurements.measureVolume(shape)
    const box = modeling.measurements.measureBoundingBox(shape)
    console.log(name, volume, JSON.stringify(box))
  } catch (e) {
    console.log(name, "ERR")
  }
}

read("薄圆", circle(0, 0, 0, 2))
read("平饼", circle(0, 0, 0, 2, 4))
read("矮饼", circle(0, 0, 0, 2, 1))
read("侧饼", circle(0, 0, 0, 2, 4, 1, 0, 0))
read("竖饼", circle(0, 0, 0, 2, 4, 0, 1, 0))
read("偏心", circle(5, 1, 0, 2, 2))
