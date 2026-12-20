import Link from 'next/link'
import type { TermSection } from '@/app/terms/terms-data'
import BulletList from '@/components/ui/BulletList'

 

export default function SectionContent({ section }: { section: TermSection }) {
  const { type, description, items, note } = section

  if (type === "list" || type === "list-text") return (
    <div className="space-y-3">
      {description && <p className="text-text-secondary text-sm leading-relaxed">{description}</p>}
      <BulletList items={items!} />
      {note && <p className="text-text-secondary text-sm italic mt-2">{note}</p>}
    </div>
  )
  
  

  if (type === "link") return (
    <div className="space-y-3">
      <p className="text-text-secondary text-sm leading-relaxed">{description}</p>
      <Link href="/contact"
        className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-colors">
        Go to Contact Page →
      </Link>
    </div>
  )

  return <p className="text-text-secondary text-sm leading-relaxed">{description}</p>
}
