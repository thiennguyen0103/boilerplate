import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { formatSaleAmount, recentSales } from '../data/sample-dashboard';

function initials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0] ?? '')
    .join('')
    .toUpperCase();
}

export function RecentSales() {
  return (
    <ul className="flex flex-col gap-5">
      {recentSales.map((sale) => (
        <li key={sale.email} className="flex items-center gap-3">
          <Avatar>
            <AvatarFallback>{initials(sale.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{sale.name}</p>
            <p className="truncate text-sm text-muted-foreground">
              {sale.email}
            </p>
          </div>
          <p className="text-sm font-medium tabular-nums">
            {formatSaleAmount(sale.amount)}
          </p>
        </li>
      ))}
    </ul>
  );
}
