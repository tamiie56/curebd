import qrcode from 'qrcode-generator'
/** A scannable code that carries the document's reference as plain text. */
export default function QrBadge({ text }: { text: string }) {
  const qr = qrcode(0, 'M')
  qr.addData(text)
  qr.make()
  return (
    <figure className="w-24 text-center text-xs">
      <div
        className="bg-white"
        role="img"
        aria-label={`QR code: ${text}`}
        dangerouslySetInnerHTML={{ __html: qr.createSvgTag({ scalable: true, margin: 8 }) }}
      />
      <figcaption>Scan for reference</figcaption>
    </figure>
  )
}
