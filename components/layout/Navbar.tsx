"use client"
import { CloseOutlined, MenuOutlined, SearchOutlined } from '@ant-design/icons';
import { Flex, Input } from 'antd'
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'

export default function Navbar() {
  const navItems = [
    { label: "Home", link: "/" },
    { label: "Fresher", link: "/?type=fresher" },
    { label: "Internship", link: "/?type=internship" },
    { label: "Experience", link: "/?type=experience" },
    { label: "About Us", link: "/about" }
  ];
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  // Keep search input synced with search query parameter if any
  useEffect(() => {
    const searchQuery = searchParams.get('search')
    if (searchQuery) {
      setSearch(searchQuery)
    } else {
      setSearch('')
    }
  }, [searchParams])

  const isActive = (link: string) => {
    if (link === '/') {
      return pathname === '/' && !searchParams.get('type')
    }
    if (link.startsWith('/?type=')) {
      const typeValue = link.split('type=')[1]
      return pathname === '/' && searchParams.get('type') === typeValue
    }
    return pathname === link
  }

  return (
    <nav className="w-full fixed top-0 left-0 z-50 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/50 shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between w-full h-16 gap-4">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-1 hover:opacity-90 transition-opacity">
            <span className="text-red-500 font-extrabold text-2xl sm:text-3xl">#</span>
            <span className="text-slate-900 dark:text-white font-extrabold text-xl sm:text-2xl">
              Daily<span className="text-red-500">Jobs</span>
            </span>
          </Link>

          {/* Desktop Search bar */}
          <div className="flex-1 max-w-sm lg:max-w-md hidden sm:block">
            <Input.Search
              placeholder="Search by location or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onSearch={(val) => {
                if (val.trim()) {
                  router.push(`/?search=${encodeURIComponent(val.trim())}`)
                } else {
                  router.push('/')
                }
              }}
              allowClear
              onClear={() => {
                setSearch('')
                router.push('/')
              }}
              className="w-full"
              size="middle"
            />
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-6">
            <ul className="flex items-center gap-6 m-0 p-0 list-none">
              {navItems.map((i) => {
                const active = isActive(i.link)
                return (
                  <li className='text-red-500' key={i.label}>
                    <Link
                      href={i.link}
                      className={`text-base font-semibold transition-all relative py-1 ${active
                          ? 'text-red-500 dark:text-red-400'
                          : 'text-slate-600 dark:text-slate-300 hover:text-red-500 dark:hover:text-red-400'
                        }`}
                    >
                      {i.label}
                      {active && (
                        <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-red-500 dark:bg-red-400 rounded-full" />
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setOpen(!open)}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-none"
              aria-label="Toggle menu"
            >
              {open ? <CloseOutlined style={{ fontSize: '20px' }} /> : <MenuOutlined style={{ fontSize: '20px' }} />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {open && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 shadow-lg px-4 py-4 flex flex-col gap-3 transition-all duration-300">

          {/* Mobile Search bar */}
          <div className="sm:hidden mb-2">
            <Input.Search
              placeholder="Search location or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onSearch={(val) => {
                if (val.trim()) {
                  router.push(`/?search=${encodeURIComponent(val.trim())}`)
                } else {
                  router.push('/')
                }
                setOpen(false)
              }}
              allowClear
              onClear={() => {
                setSearch('')
                router.push('/')
                setOpen(false)
              }}
              className="w-full"
              size="middle"
            />
          </div>

          {/* Mobile Links */}
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = isActive(item.link)
              return (
                <Link
                  key={item.label}
                  href={item.link}
                  onClick={() => setOpen(false)}
                  className={`px-3 py-2 rounded-lg text-base font-semibold transition-colors ${active
                      ? 'bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                    }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </div>

        </div>
      )}    
        
    </nav>
  );
}

