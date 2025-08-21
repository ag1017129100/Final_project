import videoSrc from "@assets/19419586-hd_1920_1080_30fps.mp4";

export default function VideoBackground() {
  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden z-0">
      <video 
        className="w-full h-full object-cover parallax-bg" 
        autoPlay 
        muted 
        loop 
        playsInline
      >
        <source src={videoSrc} type="video/mp4" />
      </video>
      <div className="absolute inset-0 video-overlay"></div>
    </div>
  );
}