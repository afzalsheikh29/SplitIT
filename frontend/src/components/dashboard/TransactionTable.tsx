// frontend/src/components/dashboard/TransactionTable.tsx
import React from "react";

interface Transaction {
  id: string;
  date: string;
  category: string;
  // can be number, string, null, etc. – we normalize it before using
  amount: number | string | null | undefined;
  type: "income" | "expense";
  account?: string;
  description?: string;
}

interface TransactionTableProps {
  transactions: Transaction[];
  className?: string;
  showAccount?: boolean;
}

const TransactionTable: React.FC<TransactionTableProps> = ({
  transactions,
  className = "",
  showAccount = true,
}) => {
  return (
    <div className={`overflow-x-auto -mx-4 md:-mx-5 ${className}`}>
      <div className="inline-block min-w-full align-middle">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="py-3 px-4 md:px-5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Date
              </th>
              <th className="py-3 px-4 md:px-5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Type
              </th>
              <th className="py-3 px-4 md:px-5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Category
              </th>
              <th className="py-3 px-4 md:px-5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Amount
              </th>
              {showAccount && (
                <th className="py-3 px-4 md:px-5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Account
                </th>
              )}
              <th className="py-3 px-4 md:px-5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Description
              </th>
            </tr>
          </thead>

          <tbody className="bg-white divide-y divide-gray-100">
            {transactions.map((tx) => {
              // 🔥 normalize amount so .toFixed never crashes
              const amount = Number(tx.amount || 0);

              return (
                <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-3 px-4 md:px-5 text-sm text-gray-900 whitespace-nowrap">
                    {tx.date}
                  </td>

                  <td className="py-3 px-4 md:px-5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium ${
                        tx.type === "income"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {tx.type === "income" ? "Income" : "Expense"}
                    </span>
                  </td>

                  <td className="py-3 px-4 md:px-5 text-sm text-gray-900 whitespace-nowrap">
                    {tx.category}
                  </td>

                  <td
                    className={`py-3 px-4 md:px-5 text-sm font-semibold whitespace-nowrap ${
                      tx.type === "income" ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    ${amount.toFixed(2)}
                  </td>

                  {showAccount && (
                    <td className="py-3 px-4 md:px-5 text-sm text-gray-900 whitespace-nowrap">
                      {tx.account ?? "-"}
                    </td>
                  )}

                  <td className="py-3 px-4 md:px-5 text-sm text-gray-600 max-w-xs truncate">
                    {tx.description ?? "-"}
                  </td>
                </tr>
              );
            })}

            {transactions.length === 0 && (
              <tr>
                <td
                  colSpan={showAccount ? 6 : 5}
                  className="py-6 px-4 md:px-5 text-center text-sm text-gray-500"
                >
                  No transactions found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransactionTable;
