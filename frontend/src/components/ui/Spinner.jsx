import { Loader2 } from 'lucide-react';

export default function Spinner({ size = 32, className = '' }) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <Loader2
        className="text-blue-600 animate-spin"
        style={{ width: size, height: size }}
      />
    </div>
  );
}
