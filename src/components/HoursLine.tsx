export default function HoursLine({ text }: { text: string }) {
  const parts = text.match(/^([^:]+:)\s+(.+)$/)
  return parts ? <><strong>{parts[1]}</strong> {parts[2]}</> : <>{text}</>
}
