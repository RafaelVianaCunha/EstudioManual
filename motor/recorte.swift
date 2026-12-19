import Foundation
import Vision
import CoreVideo
import CoreImage
import CoreGraphics
import Darwin
let w=Int(CommandLine.arguments[1])!,h=Int(CommandLine.arguments[2])!
let size=w*h*4
let seq=VNSequenceRequestHandler()
let request=VNGeneratePersonSegmentationRequest()
request.qualityLevel = .accurate
request.outputPixelFormat=kCVPixelFormatType_OneComponent8
let context=CIContext(options:[.cacheIntermediates:false])
let cs=CGColorSpaceCreateDeviceGray()
var pix:CVPixelBuffer?
guard CVPixelBufferCreate(nil,w,h,kCVPixelFormatType_32BGRA,[kCVPixelBufferIOSurfacePropertiesKey: [:]] as CFDictionary,&pix)==kCVReturnSuccess,let buf=pix else {fatalError()}
let input=FileHandle.standardInput
let out=FileHandle.standardOutput
var record=Data(count:w*h)
var i=0
let begin=Date()
while true {
    let ok:Bool = try autoreleasepool{
        CVPixelBufferLockBaseAddress(buf,[])
        let ptr=CVPixelBufferGetBaseAddress(buf)!
        precondition(CVPixelBufferGetBytesPerRow(buf)==4*w)
        let n=fread(ptr,1,size,stdin)
        CVPixelBufferUnlockBaseAddress(buf,[])
        if n==0{return false}
        precondition(n==size)
        try seq.perform([request],on:buf)
        guard let b=request.results?.first?.pixelBuffer else{fatalError()}
        let source=CIImage(cvPixelBuffer:b,options:[.colorSpace:NSNull()])
        let img=source.transformed(by:CGAffineTransform(scaleX:CGFloat(w)/source.extent.width,y:CGFloat(h)/source.extent.height))
        record.withUnsafeMutableBytes{ p in
            context.render(img,toBitmap:p.baseAddress!,rowBytes:w,bounds:CGRect(x:0,y:0,width:w,height:h),format:.L8,colorSpace:cs)
        }
        out.write(record)
        return true
    }
    if !ok {break}
    i+=1
    if i%100==0 || i==1 {fputs("\(i) quadros • \(Date().timeIntervalSince(begin)) s\n",stderr)}
}
fputs("OK \(i)\n",stderr)
