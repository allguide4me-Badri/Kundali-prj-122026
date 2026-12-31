"use client";

import { Children, cloneElement, createContext, isValidElement, useContext, useEffect, useState, type ReactNode, type FormEvent } from "react";
import { translateMessage, type Language } from "../lib/i18n";
import { usePathname } from "next/navigation";
import { pageInfo } from "../lib/seo";

const LanguageContext = createContext<{language: Language; setLanguage: (language: Language) => void}>({language:"en",setLanguage:()=>{}});

export function LanguageProvider({ children }: {children: ReactNode}) {
  const [language, setLanguage] = useState<Language>("en");
  const [ready, setReady] = useState(false);
  const pathname=usePathname();
  useEffect(()=>{try {const saved=localStorage.getItem("grahaved.language");if(saved==="hi" || saved==="en")setLanguage(saved);}catch{}setReady(true);},[]);
  useEffect(()=>{
    document.documentElement.lang=language;
    const info=pageInfo(pathname);
    if(info)document.title=info.title[language]+" | "+translateMessage(language,"Grahaved");
    const description=document.querySelector('meta[name="description"]');
    if(info)description?.setAttribute("content",info.description[language]);
    if(ready){try{localStorage.setItem("grahaved.language",language);}catch{}}
  },[language,ready,pathname]);
  return <LanguageContext.Provider value={{language,setLanguage}}>{children}</LanguageContext.Provider>;
}

/** Translate rendered presentation text, never option values, input values, URLs or data keys. */
function localizedTree(node: ReactNode, language: Language): ReactNode {
  if(typeof node==="string" || typeof node==="number")return translateMessage(language,String(node));
  if(Array.isArray(node))return Children.map(node,child=>localizedTree(child,language));
  if(!isValidElement(node))return node;
  const element=node as React.ReactElement<Record<string,unknown>>;
  if(element.props.translate==="no")return element;
  const props: Record<string,unknown>={};
  for(const key of ["aria-label","aria-description","title","placeholder","alt"]){if(typeof element.props[key]==="string")props[key]=translateMessage(language,element.props[key] as string);}
  if(element.props.children!==undefined)props.children=localizedTree(element.props.children as ReactNode,language);
  return cloneElement(element,props);
}

export function useLanguage() {
  const context=useContext(LanguageContext);
  const formInvalid = (event: FormEvent<HTMLFormElement>) => {
    const input=event.target as HTMLInputElement | HTMLSelectElement;
    const message=input.validity.valueMissing ? "Please complete this field." : input.validity.rangeOverflow || input.validity.rangeUnderflow ? "Please choose a value within the allowed range." : "Please enter a valid value.";
    input.setCustomValidity(translateMessage(context.language,message));
  };
  const clearValidity = (event: FormEvent<HTMLFormElement>) => (event.target as HTMLInputElement | HTMLSelectElement).setCustomValidity("");
  return {...context,formInvalid,clearValidity,locale:context.language==="hi"?"hi-IN-u-nu-deva":"en-GB", t:(value:string)=>translateMessage(context.language,value), localize:(node:ReactNode)=>localizedTree(node,context.language)};
}
