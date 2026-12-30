import Image from "next/image";

export function Brand({ compact = false, mobile = false }: { compact?: boolean; mobile?: boolean }) {
  return <a className={`grahaved-brand${compact ? " brand-footer" : ""}${mobile ? " brand-mobile" : ""}`} href="/" aria-label="Grahaved home">
    <span className="grahaved-symbol"><Image src="/brand/grahaved-mark.png" alt="" width={44} height={44} priority={!compact} /></span>
    <span className="grahaved-wordmark">Grahaved<small>GRAHAVED.COM</small></span>
  </a>;
}
