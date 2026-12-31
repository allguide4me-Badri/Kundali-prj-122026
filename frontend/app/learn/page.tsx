import type { Metadata } from "next";
import { LearningPage } from "../../components/learning";
export const metadata:Metadata={title:"Learn Vedic Astrology",alternates:{canonical:"/learn"},description:"Learn kundali foundations, the twelve houses, planetary dignity and chart relationships."};
export default function Page(){return <LearningPage />;}
