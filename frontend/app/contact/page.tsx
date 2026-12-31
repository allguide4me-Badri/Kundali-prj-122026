import type { Metadata } from "next";
import { ContactPage } from "../../components/contact";
export const metadata:Metadata={title:"Contact Us",alternates:{canonical:"/contact"},description:"Contact Grahaved for app questions and feedback."};
export default function Page(){return <ContactPage />;}
