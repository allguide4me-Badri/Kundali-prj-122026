import { pageMetadata } from "../../lib/seo";
import { DailyDashboard } from "../../components/daily-dashboard";

export const metadata=pageMetadata("/daily");
export default function DailyPage() { return <DailyDashboard />; }
