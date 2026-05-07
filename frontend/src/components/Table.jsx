const Table = ({ columns = [], data = [], emptyState }) => {
  if (!data.length) {
    return emptyState || null;
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 dark:border-white/10">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200/80 text-sm dark:divide-white/10">
          <thead className="bg-slate-50/90 dark:bg-slate-900/80">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 bg-white/40 dark:divide-white/10 dark:bg-slate-950/20">
            {data.map((row, index) => (
              <tr key={row.id || index} className="transition-colors hover:bg-white/80 dark:hover:bg-white/5">
                {columns.map((column) => (
                  <td key={column.key} className="px-5 py-4 align-top text-slate-600 dark:text-slate-300">
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Table;
