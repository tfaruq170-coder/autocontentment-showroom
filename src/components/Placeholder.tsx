export default function Placeholder({ title }: { title: string }) {
  return (
    <section className="p-4">
      <h1 className="text-3xl font-bold text-forest">{title}</h1>
      <p className="mt-2">This page is not built yet.</p>
    </section>
  )
}
