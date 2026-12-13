// Builds the vanity's web images from art-source/ (macOS 14+).
//   swift scripts/prepare-art.swift
// Products become trimmed transparent PNGs plus an outline ring; scenes become
// JPGs. A file in art-source/ wins over one in art-source/standins/.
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

// tiles of the stand-in contact sheet: x, y, width, height
let sheet = load("art-source/standins/sheet.png")
let tiles: [String: [CGFloat]] = [
  "scene-little-drawer": [357, 0, 330, 426], "scene-deep-drawer": [694, 0, 279, 426],
  "scene-cabinet": [979, 0, 280, 426], "scene-beauty-box": [1266, 0, 270, 426],
  "cuticle-oil": [0, 433, 263, 257], "lip-liner": [270, 433, 233, 257], "cheek-balm": [510, 433, 216, 257],
  "scrunchies": [733, 433, 256, 257], "eye-patches": [996, 433, 271, 257], "sheet-masks": [1273, 433, 263, 257],
  "cleanser": [0, 697, 209, 327], "serum": [216, 697, 209, 327], "face-roller": [432, 697, 195, 327],
  "gua-sha": [634, 697, 171, 327], "face-mist": [811, 697, 172, 327], "hand-cream": [990, 697, 153, 327],
  "eye-cream": [1150, 697, 195, 327], "hand-mirror": [1352, 697, 184, 327],
]
func source(_ name: String) -> CIImage? {
  if let own = find(name) { return own }
  guard let s = sheet, let t = tiles[name] else { return nil }
  return crop(s, t[0], t[1], t[2], t[3])
}

// the four existing photographs (the sleep mask has its own flat shot per color)
let photos = ["no-001": "lip-treatment", "moisturizer": "moisturizer", "travel-case": "travel-case"]
var cuts: [String: CIImage] = [:]
for (id, file) in photos {
  cuts[id] = try cutout(load("public/products/\(file).jpg")!)
}
cuts["sleep-mask"] = try cutout(load("art-source/sleep-mask/burgundy-front.webp")!)
for (id, img) in cuts {
  try emit(id, img)
}
// photographed colors, on the same canvas size as the burgundy one
for name in ["ivory", "rose"] {
  let cut = fit(try cutout(load("art-source/sleep-mask/\(name)-front.webp")!), 800)
  let w = CGFloat(manifest["sleep-mask"]!["w"]!), h = CGFloat(manifest["sleep-mask"]!["h"]!)
  let base = fit(cuts["sleep-mask"]!, 800).extent
  let sized = cut.transformed(by: .init(scaleX: base.width / cut.extent.width, y: base.height / cut.extent.height), highQualityDownsample: true)
  let placed = atOrigin(sized).transformed(by: .init(translationX: (w - base.width) / 2, y: (h - base.height) / 2))
  try png(placed.composited(over: CIImage(color: .clear).cropped(to: CGRect(x: 0, y: 0, width: w, height: h))), "\(out)/sleep-mask--\(name).png")
}
// the night edit: the four pieces standing together
do {
  func place(_ id: String, _ height: CGFloat, _ x: CGFloat, _ y: CGFloat) -> CIImage {
    let i = cuts[id]!
    let s = height / i.extent.height
    return atOrigin(i.transformed(by: .init(scaleX: s, y: s), highQualityDownsample: true))
      .transformed(by: .init(translationX: x, y: y))
  }
  let group = place("moisturizer", 270, 40, 0)
    .composited(over: place("sleep-mask", 180, 300, 10))
    .composited(over: place("no-001", 560, 250, 170))
    .composited(over: place("travel-case", 640, 330, 180))
  try emit("night-edit", atOrigin(group))
}

let ids = ["cuticle-oil", "lip-liner", "cheek-balm", "scrunchies", "eye-patches", "sheet-masks", "cleanser",
  "serum", "face-roller", "gua-sha", "face-mist", "hand-cream", "eye-cream", "hand-mirror"]
for id in ids {
  guard let img = source(id) else { print("MISSING", id); continue }
  var cut = try cutout(img)
  if id == "hand-mirror" {
    // the box is a plain upright shape: fill inside its own outline
    let handler = VNImageRequestHandler(ciImage: img)
    let req = VNGenerateForegroundInstanceMaskRequest()
    try handler.perform([req])
    if let r = req.results?.first {
      let mask = CIImage(cvPixelBuffer: try r.generateScaledMaskForImage(forInstances: r.allInstances, from: handler))
      let blend = CIFilter.blendWithMask()
      blend.inputImage = img
      blend.backgroundImage = CIImage.empty()
      blend.maskImage = mask
      cut = fillHoles(blend.outputImage!.cropped(to: img.extent), from: img)
    }
  }
  try emit(id, cut)
}

// the three newer pieces. Their own file wins; otherwise a stand-in is lifted
// from the pictures we have.
if let own = find("beauty-box") { try emit("beauty-box", try cutout(own)) }
else if let v = load("art-source/standins/scene-vanity.png") { try emit("beauty-box", try cutout(crop(v, 362, 360, 172, 102))) }
if let own = find("cotton-towel") { try emit("cotton-towel", try cutout(own)) }
else if let s = sheet { try emit("cotton-towel", atOrigin(crop(s, 1101, 135, 80, 49))) }
if let own = find("drawer-organizer") { try emit("drawer-organizer", try cutout(own)) }
else if let s = sheet { try emit("drawer-organizer", atOrigin(crop(s, 372, 103, 303, 229))) }

// color choices: the same photograph with the body dyed
let shades: [String: (Double, Double, Double)] = [
  "burgundy": (123, 30, 58), "ivory": (236, 229, 220), "blush": (232, 201, 211), "rose": (213, 154, 174), "charcoal": (62, 56, 58),
]
func dye(_ i: CIImage, _ to: (Double, Double, Double), keepMetal: Bool) -> CIImage {
  let w = Int(i.extent.width), h = Int(i.extent.height)
  var px = [UInt8](repeating: 0, count: w * h * 4)
  ctx.render(i, toBitmap: &px, rowBytes: w * 4, bounds: i.extent, format: .RGBA8, colorSpace: srgb)
  func lum(_ o: Int) -> Double { (0.3 * Double(px[o]) + 0.59 * Double(px[o + 1]) + 0.11 * Double(px[o + 2])) / max(1, Double(px[o + 3])) * 255 }
  let solid = stride(from: 0, to: px.count, by: 4).filter { px[$0 + 3] > 200 }.map { lum($0) }.sorted()
  let mid = max(20, solid.isEmpty ? 128 : solid[solid.count / 2])
  for o in stride(from: 0, to: px.count, by: 4) where px[o + 3] > 0 {
    let a = Double(px[o + 3]) / 255, l = lum(o)
    // rose-toned clasps are much brighter and warmer than the leather
    if keepMetal && l > mid + 55 && Double(px[o]) > Double(px[o + 2]) * 1.2 { continue }
    let k = l / mid
    let t = [to.0, to.1, to.2]
    for c in 0..<3 {
      let v = k <= 1 ? t[c] * (0.25 + 0.75 * k) : t[c] + (255 - t[c]) * min(1, (k - 1) * 0.35)
      px[o + c] = UInt8(max(0, min(255, v * a)))
    }
  }
  return CIImage(bitmapData: Data(px), bytesPerRow: w * 4, size: CGSize(width: w, height: h), format: .RGBA8, colorSpace: srgb)
}
// only plain single-material pieces can be dyed convincingly
let colored = ["travel-case": "burgundy"]
for (id, own) in colored {
  guard let base = load("\(out)/\(id).png") else { continue }
  for (name, rgb) in shades where name != own {
    try png(dye(base, rgb, keepMetal: id == "travel-case"), "\(out)/\(id)--\(name).png")
  }
}

/// the box and towel are sold separately, so the stand-in pictures must not
/// already contain them: cover each with the empty stretch beside it
func erase(_ i: CIImage, _ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat, from fx: CGFloat) -> CIImage {
  let patch = crop(i, fx, y, w, h).transformed(by: .init(translationX: x, y: i.extent.height - y - h))
  let white = CIImage(color: .white).cropped(to: patch.extent.insetBy(dx: 5, dy: 5))
  let blur = CIFilter.gaussianBlur()
  blur.inputImage = white.composited(over: CIImage(color: .black).cropped(to: patch.extent.insetBy(dx: -20, dy: -20)))
  blur.radius = 4
  let blend = CIFilter.blendWithMask()
  blend.inputImage = patch
  blend.backgroundImage = i
  blend.maskImage = blur.outputImage!.cropped(to: patch.extent)
  return blend.outputImage!.cropped(to: i.extent)
}
let ownScene = { (n: String) in ["png", "jpg", "jpeg", "webp"].contains { fm.fileExists(atPath: "art-source/scene-\(n).\($0)") } }

var scenes: [String: [String: Int]] = [:]
for name in ["vanity", "little-drawer", "deep-drawer", "cabinet", "beauty-box"] {
  guard var img = source("scene-\(name)") else { print("MISSING scene", name); continue }
  if name == "vanity" && !ownScene(name) { img = erase(img, 364, 362, 164, 92, from: 1062) }
  if name == "cabinet" && !ownScene(name) { img = erase(img, 1096 - 979, 128, 90, 57, from: 1018 - 979) }
  let i = fit(img, 2400)
  try ctx.writeJPEGRepresentation(of: i, to: URL(fileURLWithPath: "\(out)/scene-\(name).jpg"), colorSpace: srgb,
    options: [kCGImageDestinationLossyCompressionQuality as CIImageRepresentationOption: 0.86])
  scenes[name] = ["w": Int(i.extent.width), "h": Int(i.extent.height)]
}

let json = try JSONSerialization.data(withJSONObject: ["items": manifest, "scenes": scenes], options: [.prettyPrinted, .sortedKeys])
try json.write(to: URL(fileURLWithPath: "lib/art.json"))
