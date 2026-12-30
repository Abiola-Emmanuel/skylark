// A table that turns into cards when there is little room. The roles are written out because
// browsers forget that it is a table once its rows are laid out in another way.
// columns: [{ label, cell, width }]. cell takes a row and gives back what to show. width is optional.
export default function Table({ caption, columns, rows }) {
  return (
    <div className="@container">
      <table role="table" className="block w-full text-left @4xl:table">
        <caption className="sr-only">{caption}</caption>
        <thead role="rowgroup" className="sr-only @4xl:not-sr-only @4xl:table-header-group">
          <tr role="row" className="border-b-2 border-ink-soft">
            {columns.map(({ label }) => (
              <th key={label} role="columnheader" scope="col" className="py-3 pr-5">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="grid gap-4 @4xl:table-row-group">
          {rows.map((row) => (
            <tr
              key={row.id}
              role="row"
              className="block rounded-panel border border-rule p-4 @4xl:table-row @4xl:rounded-none @4xl:border-0 @4xl:border-b @4xl:p-0"
            >
              {columns.map(({ label, cell, width = "" }) => (
                <td
                  key={label}
                  role="cell"
                  className={`grid grid-cols-[7rem_1fr] gap-3 py-1.5 align-top @4xl:table-cell @4xl:py-4 @4xl:pr-5 ${width}`}
                >
                  <span aria-hidden="true" className="text-ink-soft @4xl:hidden">
                    {label}
                  </span>
                  <div className="min-w-0 wrap-anywhere">{cell(row)}</div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
