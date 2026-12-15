interface Props {
  id: string
  label: string
  title: string
  note: string
}

/** Temporary placeholder so navigation works end to end. Replaced phase by phase. */
export default function SectionStub({ id, label, title, note }: Props) {
  return (
    <section id={id} className="stub" aria-labelledby={`${id}-title`}>
      <span className="label">{label}</span>
      <h2 id={`${id}-title`} className="stub__title">
        {title}
      </h2>
      <p className="stub__note">{note}</p>
    </section>
  )
}
