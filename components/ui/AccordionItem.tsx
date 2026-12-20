"use client"
import { useState } from 'react'
import SectionContent from './SectionContent'

import type { TermSection } from '@/app/terms/terms-data'

export default function TermAccordionItem({ section, index }: { section: TermSection; index: number }) {
  const [open, setOpen] = useState(index === 0)
  return (
    <div className="border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-6 py-5 bg-white hover:bg-primary-soft/50 transition-colors text-left">
        <div className="flex items-center gap-4">
          <span className="text-xs font-black text-primary tracking-widest">{section.number}</span>
          <span className="font-bold text-text">{section.title}</span>
        </div>
        <span className={`text-primary text-lg transition-transform duration-200 ${open ? "rotate-45" : ""}`}>+</span>
      </button>
      {open && (
        <div className="px-6 pb-6 pt-1 bg-white border-t border-gray-50">
          <SectionContent section={section} />
        </div>
      )}
    </div>
  )
}
