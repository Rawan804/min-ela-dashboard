import { getServiceImage } from "../api/serviceImageSources";

export function ServiceImage({ serviceId }: { serviceId: string }) {
  return (
    <img
      src={getServiceImage(serviceId)}
      alt=""
      aria-hidden="true"
      draggable={false}
      loading="lazy"
      decoding="async"
      className="size-14 shrink-0 rounded-xl border border-border/70 object-cover shadow-sm transition-transform duration-300 hover:scale-105"
    />
  );
}
