import { useEffect, useState } from 'react'
import { useMatch } from 'react-router-dom'
import { ArrowUp } from 'lucide-react'
import { scrollToPageTop } from '../../utils/scroll'

// Ab dieser Scrolltiefe (in Bildschirmhöhen) erscheint der Button
const SHOW_AFTER_VIEWPORTS = 1.5

export default function BackToTop() {
  const [visible, setVisible] = useState(false)
  // Auf der Detailseite liegt auf Mobile unten die Kontaktleiste – der Button sitzt dann darüber
  const aboveContactBar = Boolean(useMatch('/listings/:id'))

  useEffect(() => {
    let frame = 0
    function update() {
      frame = 0
      setVisible(window.scrollY > window.innerHeight * SHOW_AFTER_VIEWPORTS)
    }
    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    return () => {
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  function handleClick() {
    scrollToPageTop()
    // Tastatur-Fokus mitnehmen, damit Tab oben weitergeht und nicht beim Button
    document.getElementById('main')?.focus({ preventScroll: true })
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Nach oben"
      title="Nach oben"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={`fixed right-4 sm:right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-primary-700 shadow-lift ring-1 ring-primary-100 backdrop-blur transition duration-300 ease-out-expo hover:bg-primary-700 hover:text-white active:scale-[0.96] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
        aboveContactBar ? 'bottom-24 lg:bottom-6' : 'bottom-4 sm:bottom-6'
      } ${visible ? 'opacity-100 translate-y-0' : 'pointer-events-none opacity-0 translate-y-3'}`}
    >
      <ArrowUp className="h-5 w-5" aria-hidden="true" />
    </button>
  )
}
