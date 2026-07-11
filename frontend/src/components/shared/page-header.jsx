import { Plus } from 'lucide-react';
import Button from '../ui/Button.jsx';

export default function PageHeader({ title, subtitle, onAdd, addLabel = 'Nuevo' }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </div>
      {onAdd && (
        <Button onClick={onAdd}>
          <Plus className="w-4 h-4" />
          {addLabel}
        </Button>
      )}
    </div>
  );
}
