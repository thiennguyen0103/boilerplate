import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { RecentSales } from '../components/recent-sales';
import { RevenueChart } from '../components/revenue-chart';
import { formatSummaryValue, summaryCards } from '../data/sample-dashboard';

export function DashboardPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
      <div className="max-w-2xl">
        <h1 className="text-2xl font-medium tracking-tight">Dashboard</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Sample figures for this shell. They are not live account data.
        </p>
      </div>
      <section
        aria-label="Summary"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {summaryCards.map((card) => (
          <Card key={card.label}>
            <CardHeader>
              <CardDescription>{card.label}</CardDescription>
              <CardTitle className="text-2xl tabular-nums">
                {formatSummaryValue(card)}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              {card.detail}
            </CardContent>
          </Card>
        ))}
      </section>
      <section className="grid gap-4 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Overview</CardTitle>
            <CardDescription>
              Sample revenue for the last six months.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RevenueChart />
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Recent sales</CardTitle>
            <CardDescription>
              Five sample orders from this month.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RecentSales />
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
