import React from "react";

function SparePartsTable({ columns, rows, onEdit, onDelete }) {
  const visibleColumns = columns.filter((c) => c !== "id");
  const widthMap = {
    division: 120,
    machine: 200,
    module: 200,
    location: 180,
    contingency_plan: 240,
    consequences: 260,
  };

  return (
    <div className="glass-card rounded-2xl p-4 mb-6">
      <div className="w-full overflow-x-auto max-h-[60vh] overflow-y-auto">
        <table className="w-full min-w-[900px] text-xs md:text-sm">
          <thead>
            <tr className="sticky top-0 z-10">
              {visibleColumns.map((field) => (
                <th
                  key={field}
                  className="px-3 py-2 text-left font-bold text-white bg-blue-900"
                  style={widthMap[field] ? { minWidth: widthMap[field] + "px" } : undefined}
                >
                  {field.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                </th>
              ))}
              <th
                className="px-3 py-2 text-left font-bold text-white bg-blue-900"
                style={{ minWidth: "120px" }}
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr key={row.id ?? idx} className="hover:bg-blue-950/40 odd:bg-white/5">
                {visibleColumns.map((field) => (
                  <td
                    key={field}
                    className="px-3 py-2 text-white/90 border-b border-gray-700 whitespace-nowrap"
                    style={widthMap[field] ? { minWidth: widthMap[field] + "px" } : undefined}
                    title={String(row[field] ?? "")}
                  >
                    <span className="inline-block max-w-[18rem] truncate align-middle">
                      {row[field] ?? "—"}
                    </span>
                  </td>
                ))}
                <td className="px-3 py-2 border-b border-gray-700 whitespace-nowrap" style={{ minWidth: "120px" }}>
                  <button
                    className="mr-2 px-2 py-1 rounded bg-blue-600 text-white hover:bg-blue-700"
                    onClick={() => onEdit(row)}
                  >
                    Edit
                  </button>
                  <button
                    className="px-2 py-1 rounded bg-red-600 text-white hover:bg-red-700"
                    onClick={() => onDelete(row.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default SparePartsTable;


