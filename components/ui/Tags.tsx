"se client"
import React from 'react'
interface test{item:string[],bg:string}
export interface TagListType{tag:string[],style:string}


export default function Tags({prop}:any) {
  return (
    
          <section className="bg-white border-b border-gray-100 px-6 py-5">
            <div className="max-w-3xl mx-auto flex flex-wrap gap-2 justify-center">
              {prop.tag.map((tag:string) => (
                <span key={tag} className={`${prop.style} text-xs font-semibold px-3 py-1.5 rounded-full`}>
                  {tag}
                </span>
              ))}
            </div>
          </section>
  )
}
