import { readings, edition, type Reading } from './readings';
import { Binding } from './Binding';
export function Spread({ r }: { r: Reading }) {
  const n = readings.indexOf(r);
  const next = readings[(n + 1) % readings.length]!;
  return (
    <div className="spread">
      <div className="folio">
        <a href="/map">← Map　 /　 {edition}</a>
        <small>
          0{n + 1}　 /　 {r.topic}
        </small>
      </div>
      <div className="pairing">
        <div>
          <small>Starting question</small>
          <p>{r.before}</p>
          <Binding id={r.id} />
          <h1>{r.title}</h1>
          <p className="abstract">{r.summary}</p>
        </div>
        <article>
          <small>Read together　 /　 Editorial selection</small>
          {r.stops.map(([label, title, body, href]) => (
            <section key={title}>
              <small>{label}</small>
              <h2>
                <a href={href}>{title} ↗</a>
              </h2>
              <p>{body}</p>
            </section>
          ))}
          <div className="unsettled">
            <small>Still open</small>
            <p>{r.question}</p>
          </div>
          <a href={'/map/' + next.id}>Next　 /　 {next.topic} →</a>
        </article>
      </div>
    </div>
  );
}
