import { useRef } from "react";
import { Download } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/shared/components/Button";

type Props = {
  value: string;
  boxNumber: string;
};

export function BoxQrCode({ value, boxNumber }: Props) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  const download = () => {
    const svg = wrapperRef.current?.querySelector("svg");
    if (!svg) return;
    const xml = new XMLSerializer().serializeToString(svg);
    const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${boxNumber}-qr.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div ref={wrapperRef} className="rounded-xl border border-border/70 bg-white p-3 shadow-sm">
        <QRCodeSVG
          value={value}
          size={192}
          marginSize={1}
          role="img"
          aria-label={`رمز QR للصندوق ${boxNumber}`}
        />
      </div>
      <Button type="button" variant="outline" size="sm" onClick={download}>
        <Download />
        تنزيل الرمز
      </Button>
    </div>
  );
}
