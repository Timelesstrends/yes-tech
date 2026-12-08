import { Menu, X } from 'lucide-react'

export const navItems = [
  ['home', 'Home'],
  ['about', 'About'],
  ['college', 'College'],
  ['workshop', 'Workshop'],
  ['engineering', 'Engineering'],
  ['accreditation', 'Accreditation'],
  ['gallery', 'Gallery'],
  ['partnerships', 'Partnerships'],
  ['contact', 'Contact'],
] as const

export function SiteHeader({ route, menuOpen, onMenuToggle }: {
  route: string
  menuOpen: boolean
  onMenuToggle: () => void
}) {
  return (
    <header className="sticky top-0 z-50 border-b-4 border-amber-400 bg-[#12414b] text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3 md:px-8">
        <a href="#home" className="flex items-center gap-3 font-black tracking-tight">
          <img src="/logo.png" alt="YES Technology & Services logo" className="h-12 w-12 rounded bg-white object-contain p-1" />
          <span>
            YES Technology &amp; Services
            <span className="block text-[10px] font-medium text-white/70">Building skills. Creating opportunities.</span>
          </span>
        </a>

        <button
          type="button"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation"
          onClick={onMenuToggle}
          className="rounded-md border border-white/40 p-2 md:hidden"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={`${menuOpen ? 'block' : 'hidden'} w-full md:block md:w-auto`} aria-label="Primary navigation">
          <ul className="flex flex-col gap-1 md:flex-row md:flex-wrap">
            {navItems.map(([id, label]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={route === id ? 'page' : undefined}
                  className={`block rounded px-3 py-2 text-sm font-semibold ${route === id ? 'bg-amber-400 text-[#1c1500]' : 'hover:bg-white/10'}`}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
