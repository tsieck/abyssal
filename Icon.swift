// Run from this directory with `swift Icon.swift`. No application window is needed.
// Draw in 1024-point coordinates, with (0,0) in the top left.
import Foundation
import CoreGraphics
import ImageIO

let root = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let rgb = CGColorSpace(name: CGColorSpace.sRGB)!
typealias P = CGPoint
typealias C = CGColor
func color(_ hex: Int, _ alpha: CGFloat = 1) -> C {
    C(colorSpace: rgb, components: [CGFloat((hex >> 16) & 255)/255,
        CGFloat((hex >> 8) & 255)/255, CGFloat(hex & 255)/255, alpha])!
}

extension CGMutablePath {
    func m(_ x: CGFloat, _ y: CGFloat) { move(to: P(x:x, y:y)) }
    func l(_ x: CGFloat, _ y: CGFloat) { addLine(to: P(x:x,y:y)) }
    func c(_ x1: CGFloat, _ y1: CGFloat, _ x2: CGFloat, _ y2: CGFloat, _ x: CGFloat, _ y: CGFloat) {
        addCurve(to: P(x:x, y:y), control1: P(x:x1, y:y1), control2: P(x:x2, y:y2))
    }
}
extension CGContext {
    func paint(_ path: CGPath, _ ink: C) {
        setFillColor(ink)
        addPath(path)
        fillPath()
    }
    func line(_ path: CGPath, _ ink: C, _ width: CGFloat) {
        setStrokeColor(ink); setLineWidth(width)
        addPath(path); strokePath()
    }
    func linear(_ colors: [C], _ from: P, _ to: P) {
        let grad = CGGradient(colorsSpace: rgb, colors: colors as CFArray, locations: nil)!
        drawLinearGradient(grad, start: from, end: to, options: [.drawsBeforeStartLocation,.drawsAfterEndLocation])
    }
    func glow(_ x: CGFloat, _ y: CGFloat, _ rx: CGFloat, _ ry: CGFloat, _ h: Int, _ a: CGFloat) {
        saveGState()
        translateBy(x:x, y:y)
        scaleBy(x:rx, y:ry)
        let grad = CGGradient(colorsSpace: rgb, colors: [color(h,a), color(h,a*0.28), color(h,0)] as CFArray, locations: nil)!
        drawRadialGradient(grad, startCenter: .zero, startRadius: 0, endCenter: .zero, endRadius: 1, options: [])
        restoreGState()
    }
    func dot(_ x: CGFloat, _ y: CGFloat, _ r: CGFloat, _ ink: C) {
        setFillColor(ink)
        fillEllipse(in: CGRect(x:x-r,y:y-r,width:2*r,height:2*r))
    }
}
func tile() -> CGPath {
    // Continuous-curvature corners.
    let p = CGMutablePath()
    p.m(512,100)
    p.c(718,100,782,92,851,147)
    p.c(936,215,924,318,924,512)
    p.c(924,718,932,782,877,851)
    p.c(809,936,706,924,512,924)
    p.c(306,924,242,932,173,877)
    p.c(88,809,100,706,100,512)
    p.c(100,306,92,242,147,173)
    p.c(215,88,318,100,512,100)
    p.closeSubpath()
    return p
}

// Sketch at the largest icon size. Each resolution is rasterized separately.
func path(_ draw: (CGMutablePath) -> Void) -> CGPath {
    let p = CGMutablePath()
    draw(p)
    return p
}
func polygon(_ a: CGFloat...) -> CGPath {
    path { p in
        p.m(a[0],a[1])
        for i in stride(from:2, to:a.count, by:2) { p.l(a[i],a[i+1]) }
    }
}

func draw(_ g: CGContext, size: Int) {
    func fill(_ h: Int, _ p: CGPath, _ a: CGFloat = 1) { g.paint(p,color(h,a)) }
    func edge(_ h: Int, _ w: CGFloat, _ p: CGPath, _ a: CGFloat = 1) { g.line(p,color(h,a),w) }
    func gradient(_ p: CGPath, _ h: [Int], _ x: CGFloat, _ y: CGFloat, _ u: CGFloat, _ v: CGFloat) {
        g.saveGState(); g.addPath(p); g.clip()
        g.linear(h.map { color($0) }, P(x:x,y:y),P(x:u,y:v)); g.restoreGState()
    }
    var seed = UInt32(71235)
    func rand() -> CGFloat {
        seed = seed &* 1664525 &+ 1013904223
        return CGFloat(seed >> 8) / 16777216
    }
    let shape = tile()
    let scale = CGFloat(size)/1024
    let detailed = size >= 128
    g.saveGState()
    g.setShadow(offset: CGSize(width:0,height:-11*scale),blur:24*scale,color:color(0x06132B,0.38))
    fill(0x091934,shape)
    g.restoreGState()
    g.saveGState()
    g.addPath(shape)
    g.clip()
    g.setLineCap(.round)
    g.setLineJoin(.round)

    // Moonlit water above a dark thermocline.
    g.linear([color(0x144276),color(0x092653),color(0x070F34),color(0x0E0D37)],
             P(x:275,y:90), P(x:542,y:937))
    g.glow(304,86,476,650,0x087EB2,0.71)
    g.glow(239,97,272,214,0x32C9DB,0.32)
    g.glow(543,405,482,418,0x0082BD,0.76)
    g.glow(439,678,424,282,0x4F26B5,0.48)
    for q:[CGFloat] in [[271,315,7,113],[313,526,-66,283],[358,620,115,567],[540,570,375,427],[646,715,557,672]] {
        g.saveGState()
        g.addPath(polygon(q[0],90,q[1],90,q[3],780,q[2],780));g.clip()
        g.linear([color(0xAAFFF7,0.14),color(0x49C4EA,0.04),color(0x169CF1,0)],P(x:380,y:95),P(x:320,y:599))
        g.restoreGState()
    }
    if detailed {
        for _ in 0..<145 {
            let x=rand()*820+100, y=rand()*810+100
            let ink = y < 550 ? 0x93FFFF : 0xCEC7FF
            let r=rand()*rand()*5+0.8
            if r>2.4 {g.glow(x,y,r*4,r*4,ink,0.23)}
            g.dot(x,y,r,color(ink,0.2+rand()*0.73))
        }
        for (x,y,r) in [(213,324,19),(379,203,12),(191,642,12),(832,685,17),(862,339,14),(555,821,12)] {
            g.saveGState();g.translateBy(x:CGFloat(x),y:CGFloat(y))
            let z=CGFloat(r)
            g.glow(0,0,z*2,z*2,0x5ED3FF,0.54)
            fill(0xC8FFFE,polygon(-3,-3,0,-z,3,-3,z*0.66,0,3,3,0,z,-3,3,-z*0.66,0))
            g.restoreGState()
        }
    }
    // The upper surface and the underside share a lightly tilted local axis.
    func tilt() {
        g.translateBy(x:553,y:442); g.rotate(by:0.392)
    }
    let cavity=path { p in
        p.m(-288,0); p.c(-277,-129,277,-129,288,0)
        p.c(271,115,-271,115,-288,0)
    }
    g.saveGState();tilt()
    gradient(cavity,[0x0A1960,0x4E39AC,0x2586BF,0x90D9F3],-10,-78,0,78)
    edge(0x63EAFF,6,cavity,0.83)
    g.glow(0,4,220,135,0xB081FF,0.9)
    g.restoreGState()
    // Silky trailing filaments. A separate color ramp runs down each one.
    func filament(_ p:CGPath, _ thick:CGFloat, _ hue:[Int], _ alpha:CGFloat=1) {
        g.saveGState()
        g.setAlpha(alpha)
        let expanded=p.copy(strokingWithWidth:thick,lineCap:.round,lineJoin:.round,miterLimit:2)
        gradient(expanded,hue,482,418,408,842)
        g.restoreGState()
    }
    let cool=[0x53FFFB,0x2FD4FF,0x6799FF,0xA876FF]
    let warm=[0xA7FBFF,0x70B7FF,0xA091FF,0xF2BBFF]
    let hairs=[
        path {p in p.m(336,311);p.c(298,468,166,408,177,551);p.c(198,684,71,622,34,690)},
        path {p in p.m(403,365);p.c(344,488,193,476,262,610);p.c(320,751,123,753,133,861)},
        path {p in p.m(420,359);p.c(443,520,222,527,314,645);p.c(423,784,127,856,118,964)},
        path {p in p.m(459,401);p.c(467,575,326,616,392,696);p.c(473,790,437,840,335,920)},
        path {p in p.m(461,419);p.c(423,582,564,573,493,716);p.c(438,807,327,868,398,971)},
        path {p in p.m(563,452);p.c(559,600,682,625,589,754);p.c(548,825,694,836,626,992)},
        path {p in p.m(647,485);p.c(636,592,729,624,651,727);p.c(597,824,787,842,721,905)},
        path {p in p.m(755,503);p.c(783,655,700,622,753,767);p.c(783,846,699,873,710,946)},
        path {p in p.m(786,499);p.c(845,649,721,664,864,905)}
    ]
    if size>=64 {
        for (i,p) in hairs.enumerated() {
            let ink=(i%2==0) ? cool : warm
            filament(p,5+CGFloat(i%3),ink,0.85)
            if detailed {
                g.saveGState();g.translateBy(x:14,y:-5)
                filament(p,2.7,ink,0.58);g.restoreGState()
            }
        }
    }
    // Folded oral arms shift from turquoise to orchid as they recede.
    let ribbons=[
        path {p in
            p.m(375,347);p.c(316,502,179,484,218,625)
            p.c(266,754,163,730,148,792)
            p.c(204,735,286,778,252,611)
            p.c(232,515,407,512,444,375);p.closeSubpath()
        },
        path {p in
            p.m(685,468);p.c(632,613,756,661,636,796)
            p.c(586,854,624,923,634,948)
            p.c(623,900,612,883,670,805)
            p.c(777,689,706,643,752,506);p.closeSubpath()
        },
        path {p in
            p.m(467,369);p.c(475,543,251,527,325,699)
            p.c(371,806,200,806,210,892)
            p.c(230,835,409,825,366,687)
            p.c(338,589,571,535,555,402);p.closeSubpath()
        },
        path {p in
            p.m(525,398);p.c(527,535,390,585,453,714)
            p.c(519,853,382,881,425,986)
            p.c(412,897,569,840,493,697)
            p.c(448,610,602,563,596,439);p.closeSubpath()
        },
        path {p in
            p.m(597,395);p.c(639,523,478,602,546,728)
            p.c(621,864,462,867,503,971)
            p.c(484,878,668,834,580,706)
            p.c(543,637,690,535,676,465);p.closeSubpath()
        }
    ]
    let veins=[
        path {p in p.m(414,367);p.c(366,510,185,490,236,630);p.c(269,738,201,730,171,767)},
        path {p in p.m(720,488);p.c(666,653,748,673,652,801);p.c(613,852,616,887,632,938)},
        path {p in p.m(507,391);p.c(487,553,288,539,344,697);p.c(388,818,229,812,216,878)},
        path {p in p.m(560,427);p.c(536,559,414,604,473,709);p.c(551,845,401,899,416,951)},
        path {p in p.m(637,453);p.c(627,593,503,602,562,714);p.c(631,823,499,868,502,929)}
    ]
    for (i,p) in ribbons.enumerated() {
        let tint=(i%2==0) ? warm : cool
        g.saveGState()
        g.setShadow(offset:.zero,blur:19*scale,color:color(i%2==0 ? 0x7575FF:0x00CAFF,0.8))
        fill(0x2D6CE1,p)
        g.restoreGState()
        gradient(p,i%2==0 ? [0x6AFAFF,0x0071D7,0x6757E0,0xAB6DE7,0xFFC8F7] :
                                  [0x54D9EF,0x1F6DD4,0x3774E3,0x818BFF,0xDBC4FF],581,430,453,909)
        edge(i%2==0 ? 0xB6D6FF:0x64F3FF,2.7,p,0.66)
        filament(veins[i],size<64 ? 23:11,tint,0.94)
        if detailed {
            g.saveGState()
            g.setLineDash(phase:0,lengths:[0.1,15])
            edge(0xE4FFFF,5.6,veins[i],0.85)
            g.restoreGState()
        }
    }
    g.glow(458,420,220,249,0x4871F8,0.76)
    g.glow(577,500,227,176,0x7063FF,0.69)
    g.saveGState();tilt()
    let inner=path {p in p.m(-248,2);p.c(-205,-86,205,-86,248,2);p.c(209,42,14,59,-62,43);p.c(-167,26,-196,22,-248,2)}
    fill(0x171A72,inner,0.33)
    g.glow(0,-21,199,108,0xF39EFF,0.75)
    g.glow(-7,5,129,56,0x86E2FF,0.74)
    if detailed {
        for i in -4...4 {
            let f=CGFloat(i)/5
            let a:CGFloat = f*210
            let b:CGFloat = -25*sqrt(1-f*f)+32
            edge(0xC3DEFF,6,path {p in p.m(a,b);p.c(a+9,b-20,a*0.47,-18,a*0.6,-52)},0.52)
        }
    }
    let bell=path {p in
        p.m(-288,-2)
        p.c(-292,-148,-213,-282,-17,-286)
        p.c(172,-291,282,-178,288,-2)
        p.c(261,-94,-251,-94,-288,-2)
        p.closeSubpath()
    }
    let arc=path {p in
        p.m(-288,-2);p.c(-292,-148,-213,-282,-17,-286);p.c(172,-291,282,-178,288,-2)
    }
    g.saveGState()
    g.setShadow(offset:.zero,blur:38*scale,color:color(0x1CEFFF,0.79))
    fill(0x16CBEA,bell)
    g.restoreGState()
    g.saveGState();g.addPath(bell);g.clip()
    g.linear([color(0xA3FFF0),color(0x2EEDE4),color(0x0BB8D9),color(0x1160BB),color(0x2539AB)],
             P(x:-16,y:-286),P(x:-16,y:-18))
    g.glow(120,-226,218,201,0xE6FFE1,0.83)
    g.glow(-120,-51,215,142,0x004DB7,0.88)
    g.glow(39,-83,102,122,0x726BFC,0.97)
    // Light refracts along the radial canals that reach across the bell.
    for j in -5...5 {
        let u=CGFloat(j)/5.0
        let x=u*280
        let v=x*0.79-119
        let lane=path { p in
            p.m(x,10)
            p.c(x*1.05,-169, v,-277, 63,-283)
        }
        edge(j%2==0 ? 0x82FDFF : 0x0A82CB,27,lane,0.13)
        edge(0xABFFF7,4.7,lane,0.28)
        if detailed {
            g.saveGState()
            g.setLineDash(phase:CGFloat(j)*2,lengths:[0.1,17])
            edge(0xCCFFFF,4.6,lane,0.54)
            g.restoreGState()
        }
    }
    if detailed {
        for _ in 0..<124 {
            let x=rand()*572-286,y=rand()*225-277,r=rand()*3+0.8
            g.dot(x,y,r,color(0xCBFFFC,0.27+rand()*0.57))
        }
    }
    g.glow(-200,-205,170,172,0x4CF4FF,0.58)
    let flare=path {p in
        p.m(-208,-157);p.c(-179,-214,-97,-274,29,-261)
        p.c(81,-255,30,-209,-38,-210)
        p.c(-149,-211,-225,-123,-208,-157)
    }
    fill(0xF6FFFF,flare,0.66)
    fill(0xEEFFFF,path {p in p.m(85,-256);p.c(114,-257,195,-214,210,-169);p.c(170,-204,138,-207,115,-213);p.c(80,-217,49,-242,85,-256)},0.44)
    g.glow(270,-55,103,288,0x60FFF2,0.96)
    g.glow(-262,-38,88,216,0x66E9FF,0.82)
    g.restoreGState()
    edge(0xB4FFF1,10,arc,0.92)
    // An illuminated scalloped fringe frames the darker underside.
    let lip = path {p in
        p.m(-287,-3)
        p.c(-268,-43,-250,-59,-219,-46)
        p.c(-195,-66,-170,-82,-131,-66)
        p.c(-76,-95,-42,-66,-12,-72)
        p.c(43,-86,70,-86,112,-65)
        p.c(153,-79,186,-71,210,-47)
        p.c(242,-58,271,-37,287,-3)
    }
    g.saveGState()
    g.setShadow(offset:.zero,blur:38*scale,color:color(0x10ECFC))
    edge(0x14DEE9,33,lip)
    g.restoreGState()
    edge(0xC8FFFB,15,lip)
    if detailed {
        g.saveGState()
        g.setLineDash(phase:3,lengths:[0.1,20])
        g.translateBy(x:0,y:-26)
        edge(0xBDFFF5,6.7,lip,0.92)
        g.restoreGState()
    }
    g.restoreGState()
    edge(0xBBFDF8,8,shape,0.20)
    g.restoreGState()
}

func menuIcon() throws {
    var rect = CGRect(x:0,y:0,width:18,height:18)
    guard let g = CGContext(root.appendingPathComponent("Menu.pdf") as CFURL,
                            mediaBox:&rect,nil) else {throw CocoaError(.fileWriteUnknown)}
    g.beginPDFPage(nil)
    g.translateBy(x:0,y:18)
    g.scaleBy(x:1,y:-1)
    g.setFillColor(color(0));g.setLineCap(.round)
    g.addPath(path { p in
        p.m(1,8.5); p.c(1.1,-2.1,16.9,-2.1,17,8.5)
        p.c(17,10.1,16.5,10.6,15.2,10.3)
        p.c(11,9,7,9,2.8,10.3)
        p.c(1.5,10.6,1,10.1,1,8.5)
    })
    g.addPath(path {p in
        p.m(3.6,6.3);p.c(4,4.7,5.9,2.9,7.5,2.8)
        p.c(8.1,2.8,8.4,3.8,7.5,4.2)
        p.c(6.4,4.7,5.6,5.5,5,6.6)
        p.c(4.8,7.5,3.5,7.4,3.6,6.3)
    })
    g.fillPath(using:.evenOdd)
    for i in 0...3 {
        let x = CGFloat(i)*3.35+4.05
        let b:CGFloat = (i==0 || i==3) ? 15.3:16.8
        let s:CGFloat = i>1 ? 1:-1
        g.line(path{p in p.m(x,9);p.c(x+s*2,12.25,x-s*2.6,b-2.15,x+s*0.45,b)},color(0),1.68)
    }
    g.endPDFPage();g.closePDF()
}

// Package each point size at both display scales as a PNG inside the ICNS.
func chunk(_ code: String, _ body: Data) -> Data {
    var result = Data(code.utf8)
    var size = UInt32(body.count + 8).bigEndian
    withUnsafeBytes(of: &size) { result.append(contentsOf: $0) }
    result.append(body)
    return result
}

try menuIcon()
var images = Data()
for (points, normal, retina) in [(16, "icp4", "ic11"), (32, "icp5", "ic12"),
                                (128, "ic07", "ic13"), (256, "ic08", "ic14"),
                                (512, "ic09", "ic10")] {
    for code in [normal, retina] {
        let size = points * (code == retina ? 2 : 1)
        let ctx = CGContext(data:nil,width:size,height:size,bitsPerComponent:8,bytesPerRow:0,
                            space:rgb,bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
        ctx.translateBy(x:0,y:CGFloat(size))
        ctx.scaleBy(x:CGFloat(size)/1024,y:-CGFloat(size)/1024)
        draw(ctx,size:size)
        let png = NSMutableData()
        let dest = CGImageDestinationCreateWithData(png,"public.png" as CFString,1,nil)!
        CGImageDestinationAddImage(dest,ctx.makeImage()!,nil)
        precondition(CGImageDestinationFinalize(dest))
        images.append(chunk(code,png as Data))
    }
}
try chunk("icns",images).write(to:root.appendingPathComponent("Abyssal.icns"),options:.atomic)
