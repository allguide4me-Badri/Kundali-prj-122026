import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LearningPage } from "../../../components/learning";
import { LESSONS } from "../../../lib/learning";
export const dynamicParams=false;
export function generateStaticParams(){return LESSONS.map(l=>({topic:l.slug}));}
export async function generateMetadata({params}:{params:Promise<{topic:string}>}):Promise<Metadata>{
  const {topic}=await params,lesson=LESSONS.find(l=>l.slug===topic);
  return {title:lesson?.title.en||"Learn Vedic Astrology",alternates:{canonical:`/learn/${topic}`},description:lesson?.summary.en};
}
export default async function Page({params}:{params:Promise<{topic:string}>}){
  const {topic}=await params;if(!LESSONS.some(l=>l.slug===topic))notFound();return <LearningPage slug={topic} />;
}
