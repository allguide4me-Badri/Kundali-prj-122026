"use client";
import { PublicHeader } from "./public-header";
import { useLanguage } from "./language";

export function ContactPage() {
  const {localize}=useLanguage();
  return localize(<main className="daily-shell"><PublicHeader /><section className="panel daily-intro contact-card"><div className="section-kicker">GET IN TOUCH</div><h1>Contact Us</h1><p>Questions about Grahaved, feedback or a calculation issue? Email us with the page name and a short description so we can understand your request.</p><h2>Email</h2><a className="contact-email" href="mailto:grahaved.com@gmail.com" translate="no">grahaved.com@gmail.com</a><p>Your email app will open when you select the address.</p><div className="contact-actions"><a className="outline-button" href="/learn">Explore the learning guide</a><a href="/">Back to your chart</a></div></section></main>);
}
