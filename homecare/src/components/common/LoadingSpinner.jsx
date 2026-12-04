import { Loader2 } from 'lucide-react';

export function LoadingSpinner({ text = 'Memuat data...', fullScreen = false }) {
  if (fullScreen) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-[#5C554C]">
        <Loader2 className="w-8 h-8 animate-spin text-[#A67C52]" />
        <p className="text-sm font-medium">{text}</p>
      </div>
    );
  }

  return (
    <div className="py-12 flex flex-col items-center justify-center gap-3 text-[#5C554C]">
      <Loader2 className="w-6 h-6 animate-spin text-[#A67C52]" />
      <p className="text-sm">{text}</p>
    </div>
  );
}
