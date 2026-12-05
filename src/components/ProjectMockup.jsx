import ProjectPreview from './ProjectPreview';

export default function ProjectMockup({ src, alt, videoSrc, active, className, loading = 'lazy' }) {
  return (
    <div className={`relative aspect-[1456/1040] overflow-hidden ${className}`}>
      {/* Crop the transparent padding and align the preview with the template's screen. */}
      <img
        src="/images/showcase-monitor.png"
        alt=""
        width={2000}
        height={2000}
        className="pointer-events-none absolute -left-[18.68%] -top-[52.88%] block h-auto w-[137.36%] max-w-none"
        loading={loading}
        decoding="async"
      />
      <div className="absolute inset-[2.1%_1.35%_17.2%_1.42%] overflow-hidden rounded-[3px]">
        <ProjectPreview src={src} alt={alt} videoSrc={videoSrc} active={active} className="size-full" loading={loading} autoPlay />
      </div>
    </div>
  );
}
