import { sourceInfo, type ComparedFact } from '../lib/conflicts';

/** One row per fact, one column per source document, newest-labelled source first. */
export default function FactTable({ facts }: { facts: ComparedFact[] }) {
  const docs = [...new Set(facts.flatMap((f) => f.sources.map((s) => s.doc)))].sort(
    (a, b) => sourceInfo(b).order - sourceInfo(a).order,
  );
  return (
    <div className="relative overflow-x-auto">
      <table className="data-table">
        <thead>
          <tr>
            <th>Item</th>
            {docs.map((doc) => (
              <th key={doc}>
                {sourceInfo(doc).label} ({sourceInfo(doc).effective})
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {facts.map((fact) => (
            <tr key={fact.id}>
              <td className="font-semibold">{fact.item}</td>
              {docs.map((doc) => {
                const stated = fact.sources.filter((s) => s.doc === doc);
                return (
                  <td key={doc} className="align-top">
                    {stated.length === 0 && <span className="text-ink/70">Not stated</span>}
                    {stated.map((s) => (
                      <div key={s.display}>
                        <span className={s === fact.sources[0] ? 'font-semibold text-accent' : 'text-ink/80'}>
                          {s.display}
                        </span>
                        <details className="mt-1 text-xs text-ink/70">
                          <summary className="cursor-pointer">{s.page ? `PDF page ${s.page}` : 'Source text'}</summary>
                          <p className="mt-1 max-w-64 whitespace-normal leading-relaxed">{s.quote}</p>
                        </details>
                      </div>
                    ))}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
