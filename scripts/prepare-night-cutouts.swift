// Vanity cut-outs from Evelina's Dec 13 pictures. Run after prepare-art.swift
// and prepare-night-ritual.mjs:
//   swift scripts/prepare-night-cutouts.swift
// (the helpers are the ones in prepare-art.swift)
import CoreImage
import CoreImage.CIFilterBuiltins
import Foundation
import Vision

let fm = FileManager.default
let ctx = CIContext()
let srgb = CGColorSpace(name: CGColorSpace.sRGB)!
let out = "public/vanity"
try fm.createDirectory(atPath: out, withIntermediateDirectories: true)

func load(_ path: String) -> CIImage? { CIImage(contentsOf: URL(fileURLWithPath: path)) }
func find(_ name: String) -> CIImage? {
  for dir in ["art-source", "art-source/standins"] {
    for ext in ["png", "jpg", "jpeg", "webp"] {
      if let img = load("\(dir)/\(name).\(ext)") { return img }
    }
  }
  return nil
}
func atOrigin(_ i: CIImage) -> CIImage {
  i.transformed(by: .init(translationX: -i.extent.minX, y: -i.extent.minY))
}
func fit(_ i: CIImage, _ maxSide: CGFloat) -> CIImage {
  let s = min(1, maxSide / max(i.extent.width, i.extent.height))
  return atOrigin(i.transformed(by: .init(scaleX: s, y: s), highQualityDownsample: true))
}
/// crop with a top-left origin, as measured in any image viewer
func crop(_ i: CIImage, _ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat) -> CIImage {
  atOrigin(i.cropped(to: CGRect(x: x, y: i.extent.height - y - h, width: w, height: h)))
}
func png(_ i: CIImage, _ path: String) throws {
  try ctx.writePNGRepresentation(of: i, to: URL(fileURLWithPath: path), format: .RGBA8, colorSpace: srgb)
}

/// subject lifted off its background, with the pale fringe shaved off
func cutout(_ image: CIImage) throws -> CIImage {
  let handler = VNImageRequestHandler(ciImage: image)
  let req = VNGenerateForegroundInstanceMaskRequest()
  try handler.perform([req])
  guard let r = req.results?.first else { throw NSError(domain: "no subject", code: 1) }
  var mask = CIImage(cvPixelBuffer: try r.generateScaledMaskForImage(forInstances: r.allInstances, from: handler))
  let erode = CIFilter.morphologyMinimum()
  erode.inputImage = mask
  erode.radius = Float(max(1, image.extent.width / 900))
  mask = erode.outputImage!.cropped(to: image.extent)
  let blend = CIFilter.blendWithMask()
  blend.inputImage = image
  blend.backgroundImage = CIImage.empty()
  blend.maskImage = mask
  // trim to the subject
  let box = try r.generateMaskedImage(ofInstances: r.allInstances, from: handler, croppedToInstancesExtent: true)
  let target = CGSize(width: CVPixelBufferGetWidth(box), height: CVPixelBufferGetHeight(box))
  return trim(blend.outputImage!.cropped(to: image.extent), expecting: target)
}
func trim(_ i: CIImage, expecting: CGSize) -> CIImage {
  let w = Int(i.extent.width), h = Int(i.extent.height)
  var px = [UInt8](repeating: 0, count: w * h * 4)
  ctx.render(i, toBitmap: &px, rowBytes: w * 4, bounds: i.extent, format: .RGBA8, colorSpace: srgb)
  var minX = w, minY = h, maxX = 0, maxY = 0
  for y in 0..<h {
    for x in 0..<w where px[(y * w + x) * 4 + 3] > 24 {
      minX = min(minX, x); maxX = max(maxX, x); minY = min(minY, y); maxY = max(maxY, y)
    }
  }
  return crop(i, CGFloat(minX), CGFloat(minY), CGFloat(maxX - minX + 1), CGFloat(maxY - minY + 1))
}

/// white ring that hugs the silhouette; used as a CSS mask for empty places
func outline(_ i: CIImage) -> CIImage {
  let line = max(2, max(i.extent.width, i.extent.height) * 0.009)
  let pad = line * 2
  let canvas = CGRect(x: 0, y: 0, width: i.extent.width + pad * 2, height: i.extent.height + pad * 2)
  let white = CIFilter.colorMatrix()
  white.inputImage = i.transformed(by: .init(translationX: pad, y: pad)).composited(over: CIImage(color: .clear).cropped(to: canvas))
  white.rVector = CIVector(x: 0, y: 0, z: 0, w: 1)
  white.gVector = CIVector(x: 0, y: 0, z: 0, w: 1)
  white.bVector = CIVector(x: 0, y: 0, z: 0, w: 1)
  let solid = white.outputImage!.cropped(to: canvas)
  let grow = CIFilter.morphologyMaximum()
  grow.inputImage = solid
  grow.radius = Float(line)
  let ring = CIFilter.sourceOutCompositing()
  ring.inputImage = grow.outputImage!.cropped(to: canvas)
  ring.backgroundImage = solid
  return ring.outputImage!.cropped(to: canvas)
}

/// mirror glass is see-through to the subject mask: put back anything enclosed
/// by the cutout from the original picture
func fillHoles(_ cut: CIImage, from original: CIImage) -> CIImage {
  let w = Int(cut.extent.width), h = Int(cut.extent.height)
  var px = [UInt8](repeating: 0, count: w * h * 4)
  ctx.render(cut, toBitmap: &px, rowBytes: w * 4, bounds: cut.extent, format: .RGBA8, colorSpace: srgb)
  var outside = [Bool](repeating: false, count: w * h)
  var stack: [Int] = []
  func visit(_ i: Int) { if !outside[i] && px[i * 4 + 3] < 128 { outside[i] = true; stack.append(i) } }
  for x in 0..<w { visit(x); visit((h - 1) * w + x) }
  for y in 0..<h { visit(y * w); visit(y * w + w - 1) }
  while let i = stack.popLast() {
    if i % w > 0 { visit(i - 1) }
    if i % w < w - 1 { visit(i + 1) }
    if i >= w { visit(i - w) }
    if i < w * (h - 1) { visit(i + w) }
  }
  var mask = [UInt8](repeating: 0, count: w * h * 4)
  for i in 0..<(w * h) { let v: UInt8 = outside[i] ? 0 : 255; for c in 0..<4 { mask[i * 4 + c] = v } }
  let m = CIImage(bitmapData: Data(mask), bytesPerRow: w * 4, size: CGSize(width: w, height: h), format: .RGBA8, colorSpace: srgb)
  let blend = CIFilter.blendWithMask()
  blend.inputImage = original
  blend.backgroundImage = CIImage.empty()
  blend.maskImage = m
  return trim(blend.outputImage!.cropped(to: original.extent), expecting: original.extent.size)
}

var manifest: [String: [String: Int]] = [:]
func emit(_ id: String, _ img: CIImage, pad: Bool = true) throws {
  let i = fit(img, 800)
  let ring = outline(i)
  // pad the cutout to the ring's canvas so both line up exactly
  let p = (ring.extent.width - i.extent.width) / 2
  let padded = i.transformed(by: .init(translationX: p, y: p))
    .composited(over: CIImage(color: .clear).cropped(to: ring.extent))
  try png(padded, "\(out)/\(id).png")
  try png(ring, "\(out)/\(id)-outline.png")
  manifest[id] = ["w": Int(ring.extent.width), "h": Int(ring.extent.height)]
  print("ok", id, Int(ring.extent.width), Int(ring.extent.height))
}

if let old = try? Data(contentsOf: URL(fileURLWithPath: "lib/art.json")),
   let json = try? JSONSerialization.jsonObject(with: old) as? [String: Any],
   let items = json["items"] as? [String: [String: Int]] {
  manifest = items
}

// [cut-out name: picture]
let pictures: [(String, String)] = [
  ("evening-candle", "public/products/evening-candle.jpg"),
  ("night-journal", "public/products/night-journal.jpg"),
  ("robe", "public/products/robe/scene.jpg"),
  ("night-ritual-set", "art-source/night/box-ivory.jpg"),
  ("beauty-box", "art-source/beauty-box/burgundy.png"),
  ("drawer-organizer", "art-source/night/organizer-ivory.jpg"),
  ("face-mist", "public/products/face-mist/marble.jpg"),
]
for (id, path) in pictures {
  guard let image = load(path) else { print("MISSING", path); continue }
  do { try emit(id, try cutout(atOrigin(image))) } catch { print("FAILED", id, error) }
}

var json = try JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: "lib/art.json"))) as! [String: Any]
json["items"] = manifest
try JSONSerialization.data(withJSONObject: json, options: [.prettyPrinted, .sortedKeys]).write(to: URL(fileURLWithPath: "lib/art.json"))
