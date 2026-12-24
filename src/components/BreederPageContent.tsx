import React from 'react'

export default function BreederPageContent({
  children,
  wide = false,
  bgColor,
  sidebar,
  themeLayout,
}: {
  children: React.ReactNode
  wide?: boolean
  bgColor?: string | null
  sidebar?: React.ReactNode
  themeLayout?: string
}) {
  const panelStyle = bgColor
    ? { backgroundColor: bgColor + 'F2' }
    : { backgroundColor: 'rgba(255,255,255,0.94)' }

  return (
    <div className="mx-auto pb-10 md:pb-16" style={{ width: themeLayout === '2a' ? '90%' : '80%' }}>
      <div
        className="breeder-content-panel rounded-b-2xl shadow-[0_20px_55px_rgba(31,45,36,0.10)] backdrop-blur-sm"
        style={panelStyle}
      >
        {sidebar ? (
          <div className="flex flex-col items-start gap-10 p-6 sm:p-8 md:p-[42px] lg:flex-row">
            <div className="breeder-content-main min-w-0 w-full flex-1 lg:w-auto">{children}</div>
            <div className="w-full flex-shrink-0 lg:sticky lg:top-[104px] lg:w-[300px]">{sidebar}</div>
          </div>
        ) : (
          <div className="breeder-content-main p-6 sm:p-8 md:p-[42px]">{children}</div>
        )}
      </div>
    </div>
  )
}
