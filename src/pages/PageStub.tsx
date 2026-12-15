export default function PageStub({ title, tint }: { title: string; tint: string }) {
  return (
    <section style={{ minHeight: '100svh', display: 'grid', placeItems: 'center', textAlign: 'center', padding: '8rem 1.5rem 4rem',
      background: `linear-gradient(160deg, var(--ivory), ${tint} 70%, #fff)` }}>
      <div><h1 style={{ fontSize: 'var(--step-hero)' }}>{title}</h1>
      <p style={{ color: 'var(--ink-soft)', marginTop: '1rem' }}>Coming in the next phase.</p></div>
    </section>)
}
