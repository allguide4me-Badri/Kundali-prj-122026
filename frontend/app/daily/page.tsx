import type { Metadata } from "next";
import { DailyDashboard } from "../../components/daily-dashboard";

export const metadata: Metadata = {title:"Daily Panchang",alternates:{canonical:"/daily"},description:"Local Rahu Kalam, Panchang and sidereal planetary positions."};
export default function DailyPage() { return <DailyDashboard />; }
