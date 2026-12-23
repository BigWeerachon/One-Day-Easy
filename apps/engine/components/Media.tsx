import { MOCK } from "@/lib/schema";
/** รูป หรือช่องว่างที่บอกว่าต้องใช้รูปอะไร */
export default function Media({ src, alt = "", size = "1600×1200", eager, i }: { src: string; alt?: string; size?: string; eager?: boolean; i?: number }) {
  return <div className="media" data-reveal style={i ? ({ "--i": i } as React.CSSProperties) : undefined}>
    {src.startsWith(MOCK) ? <div className="ph" lang="th"><b>รูป: {src.slice(MOCK.length)}</b><span>{size}</span></div>
      : <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} />}
  </div>;
}
