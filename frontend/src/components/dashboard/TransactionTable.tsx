import React from "react";

interface Transaction {
  id: string;
  date: string;
  category: string;
  amount: number;
  type: "income" | "expense";
}

interface TransactionTableProps {
  transactions: Transaction[];
}

const TransactionTable: React.FC<TransactionTableProps> = ({
  transactions,
}) => (
  <table className="w-full border-collapse mt-2">
    <thead>
      <tr>
        <th>Date</th>
        <th>Category</th>
        <th>Amount</th>
        <th>Type</th>
      </tr>
    </thead>
    <tbody>
      {transactions.map((tx) => (
        <tr key={tx.id}>
          <td>{tx.date}</td>
          <td>{tx.category}</td>
          <td>{tx.amount}</td>
          <td>{tx.type}</td>
        </tr>
      ))}
    </tbody>
  </table>
);

export default TransactionTable;
