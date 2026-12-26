import { useEffect, useRef, useState } from 'react'
import JsBarcode from 'jsbarcode'
import { printCard } from '../utils'
function Bars({ code }: { code: string }) {
  const ref = useRef<SVGSVGElement>(null)
  useEffect(() => {
    if (ref.current)
      JsBarcode(ref.current, code, { format: 'CODE128', height: 45, width: 1.4, fontSize: 12, margin: 6 })
  }, [code])
  return <svg ref={ref} className="max-w-full" />
}
export default function BarcodeButton({ code, title }: { code: string; title: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className="text-sm font-bold text-primary" onClick={() => setOpen(true)}>
        Barcode label
      </button>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4 print:static print:bg-white print:p-0">
          <article
            role="dialog"
            aria-label="Barcode label"
            className="rounded-xl bg-white p-4 text-center text-black"
          >
            <p className="text-sm font-bold">{title}</p>
            <Bars code={code} />
            <div className="flex justify-center gap-4 print:hidden">
              <button type="button" className="btn" onClick={printCard}>
                Print label
              </button>
              <button type="button" onClick={() => setOpen(false)}>
                Close
              </button>
            </div>
          </article>
        </div>
      )}
    </>
  )
}
