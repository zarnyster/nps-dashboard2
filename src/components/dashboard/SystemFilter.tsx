import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface SystemFilterProps {
  systems: string[];
  selectedSystem: string;
  onSystemChange: (system: string) => void;
}

export function SystemFilter({ systems, selectedSystem, onSystemChange }: SystemFilterProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium text-slate-600">Система:</span>
      <Select value={selectedSystem} onValueChange={onSystemChange}>
        <SelectTrigger className="w-[280px]">
          <SelectValue placeholder="Все системы" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Все системы</SelectItem>
          {systems.map((system) => (
            <SelectItem key={system} value={system}>
              {system}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
