import React from 'react'

export default function BreederPageContent({
  children,
  wide = false,
  bgColor,
  sidebar,
}: {
  children: React.ReactNode
  wide?: boolean
  bgColor?: string | null
  sidebar?: React.ReactNode
}) {
  const panelStyle = bgColor
    ? { backgroundColor: bgColor + 'F2' }
    : { backgroundColor: 'rgba(255,255,255,0.94)' }

  return (
    <div className={`${wide ? 'max-w-6xl' : 'max-w-5xl'} mx-auto px-4 pb-10 md:pb-16`}>
      <div
        className="rounded-b-3xl shadow-[0_20px_55px_rgba(31,45,36,0.10)] backdrop-blur-sm"
        style={panelStyle}
      >
        {sidebar ? (
          <div className="flex items-start gap-6 p-5 sm:p-8 md:p-10">
            <div className="min-w-0 flex-1">{children}</div>
            <div className="hidden w-64 flex-shrink-0 lg:block">{sidebar}</div>
          </div>
        ) : (
          <div className="p-5 sm:p-8 md:p-10">{children}</div>
        )}
      </div>
    </div>
  )
}
