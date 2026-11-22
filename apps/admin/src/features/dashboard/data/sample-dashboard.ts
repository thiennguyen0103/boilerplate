export type SummaryCard = {
  label: string;
  value: number;
  format: 'currency' | 'number';
  detail: string;
};

export type RevenuePoint = {
  month: string;
  revenue: number;
};

export type RecentSale = {
  name: string;
  email: string;
  amount: number;
};

export const summaryCards: SummaryCard[] = [
  {
    label: 'Total revenue',
    value: 45231.89,
    format: 'currency',
    detail: '+20.1% from last month',
  },
  {
    label: 'Subscriptions',
    value: 2350,
    format: 'number',
    detail: '+180.1% from last month',
  },
  {
    label: 'Sales',
    value: 12234,
    format: 'number',
    detail: '+19% from last month',
  },
  {
    label: 'Active now',
    value: 573,
    format: 'number',
    detail: '+201 since the last hour',
  },
];

export const revenueByMonth: RevenuePoint[] = [
  { month: 'Jan', revenue: 4200 },
  { month: 'Feb', revenue: 3800 },
  { month: 'Mar', revenue: 5100 },
  { month: 'Apr', revenue: 4700 },
  { month: 'May', revenue: 6200 },
  { month: 'Jun', revenue: 5800 },
];

export const recentSales: RecentSale[] = [
  { name: 'Nora Hale', email: 'nora.hale@example.com', amount: 1999 },
  { name: 'Jonah Ellis', email: 'jonah.ellis@example.com', amount: 39 },
  { name: 'Priya Shah', email: 'priya.shah@example.com', amount: 299 },
  { name: 'Mateo Cruz', email: 'mateo.cruz@example.com', amount: 99 },
  { name: 'Helen Cho', email: 'helen.cho@example.com', amount: 450 },
];

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

const number = new Intl.NumberFormat('en-US');

export function formatSummaryValue(card: SummaryCard) {
  if (card.format === 'currency') {
    return currency.format(card.value);
  }

  return number.format(card.value);
}

export function formatSaleAmount(amount: number) {
  return currency.format(amount);
}
