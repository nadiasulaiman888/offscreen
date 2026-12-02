/* eslint-disable @next/next/no-img-element */
import { photo, type PhotoKey } from "@/data/photos";

export default function Photo({ k, w = 1200, className = "", alt = "", eager = false }: { k: PhotoKey; w?: number; className?: string; alt?: string; eager?: boolean }) {
  return <img src={photo(k, w)} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" className={`h-full w-full object-cover ${className}`} />;
}
