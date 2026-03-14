import { AnalyticsCharts } from '@/components/viz/AnalyticsCharts';

export default function DashboardAnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Analytics</h1>
        <p className="mt-1 text-sm text-slate-400">
          Charts built from published agents in Firestore.
        </p>
      </div>
      <AnalyticsCharts />
    </div>
  );
}
