import { termsSections,pageData, tagList } from './terms-data'
import TermAccordionItem from './components/TermAccordionItem'
import BannerSection from '@/components/ui/BannerSection'
import Tags, { TagListType } from '@/components/ui/Tags'
import AccordionItem from '../privacy-policy/components/AccordionItem'

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">

      {/* Hero */}


      <BannerSection prop={pageData}/>

      {/* Chips */}

      <Tags prop={tagList} />

      {/* Accordion */}
      <section className="py-14 px-6">
        <div className="max-w-3xl mx-auto space-y-3">
          {termsSections.map((section:any, i) => (
            <>
            {/* <TermAccordionItem key={section.number} section={section} index={i} /> */}
            <AccordionItem key={section.number} section={section} index={i}/>
          
            </>))}
        </div>
      </section>

      <section className="pb-16 px-6 text-center">
        <p className="text-gray-400 text-xs">© {new Date().getFullYear()} Daily Job Search. All rights reserved.</p>
      </section>

    </main>
  )
}