import { CheckCircle2 } from "lucide-react";

interface ProductSpecsTableProps {
  description: string[];
  descriptionHtml?: string;
  features?: string[];
  specs: Record<string, string>;
}

export function ProductSpecsTable({
  description,
  descriptionHtml,
  features,
  specs,
}: ProductSpecsTableProps) {
  const specEntries = Object.entries(specs);

  return (
    <section className="surface-panel mt-10 p-6 shadow-sm sm:p-8">
      <h2 className="mb-5 text-2xl font-bold tracking-tight text-foreground">
        Product details &amp; specifications
      </h2>

      {descriptionHtml ? (
        <div
          className="mb-6 space-y-3 text-base leading-7 text-muted-foreground [&_h2]:mt-4 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-foreground [&_h3]:mt-3 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-foreground [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-1 [&_a]:text-primary [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: descriptionHtml }}
        />
      ) : (
        description.length > 0 && (
          <div className="mb-6 space-y-3 text-base leading-7 text-muted-foreground">
            {description.map((desc, i) => (
              <p key={i}>{desc}</p>
            ))}
          </div>
        )
      )}

      {features && features.length > 0 && (
        <div className="mb-6 rounded-xl border border-border/70 bg-muted/30 p-4 sm:p-5">
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-foreground">
            Key Features
          </h3>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {features.map((feat, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-sm text-muted-foreground"
              >
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {specEntries.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <tbody>
              {specEntries.map(([key, val], idx) => (
                <tr key={key} className={idx % 2 === 0 ? "bg-muted/40" : "bg-card"}>
                  <td className="w-1/3 border border-border/70 px-4 py-3 font-semibold text-foreground">
                    {key}
                  </td>
                  <td className="border border-border/70 px-4 py-3 text-muted-foreground">
                    {val}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
