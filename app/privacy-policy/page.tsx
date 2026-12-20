import { sections, summaryChips } from './privacy-data'
import AccordionItem from './components/AccordionItem'
import BannerSection from '@/components/ui/BannerSection'

export default function PrivacyPolicyPage() {
  const item={title:"Legal", sub:"Privacy Policy",
  description:" Your privacy is important to us. This policy explains how we collect, use, and protect your information."
}
  return (
    <main className="min-h-screen bg-bg text-text">

      {/* Hero */}
      <BannerSection prop={item}/>

      {/* Chips */}
      <section className="bg-white border-b border-gray-100 px-6 py-5">
        <div className="max-w-3xl mx-auto flex flex-wrap gap-2 justify-center">
          {summaryChips.map((chip) => (
            <span key={chip} className="bg-primary-soft border border-border text-primary text-xs font-semibold px-3 py-1.5 rounded-full">{chip}</span>
          ))}
        </div>
      </section>

      {/* Accordion */}
      <section className="py-14 px-6">
        <div className="max-w-3xl mx-auto space-y-3">
          {sections.map((section, i) => (
            <AccordionItem key={section.number} section={section} index={i} />
          ))}
        </div>
      </section>

      <section className="pb-16 px-6 text-center">
        <p className="text-text-secondary text-xs">© {new Date().getFullYear()} Daily Job Search. All rights reserved.</p>
      </section>

    </main>
  )
}