"use client"

import React from 'react'

export default function BannerSection({prop}:any) {
  return (
          <section className={`relative overflow-hidden bg-gradient-to-br ${prop?.bg}  text-white px-6 py-24 text-center`}>
        <div className="absolute inset-0 opacity-10"
        //   style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "32px 32px" }} 
          />
        <div className="relative max-w-3xl mx-auto">
          <span className="inline-block bg-white/20 text-white text-xs font-semibold tracking-widest uppercase px-4 py-1.5 rounded-full mb-6">
            {prop?.title}
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight mb-6">
            {prop?.sub}
          </h1>
          <p className="text-lg md:text-xl text-white/85 leading-relaxed max-w-2xl mx-auto">{prop?.description}</p>
        </div>
      </section>
  )
}
