"use client";

import { useState, useMemo } from "react";
import { DollarSign, Users, TrendingUp, TrendingDown } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { DueToday } from "@/components/DueToday";
import { TransactionList } from "@/components/TransactionList";
import { AddClientDialog } from "@/components/AddClientDialog";
import { AddTransactionDialog } from "@/components/AddTransactionDialog";
import type { Client, Transaction, TransactionWithClient } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

const initialClients: Client[] = [
  { id: "1", name: "John Doe", email: "john.doe@example.com", phone: "123-456-7890" },
  { id: "2", name: "Jane Smith", email: "jane.smith@example.com", phone: "098-765-4321" },
  { id: "3", name: "Peter Jones", email: "peter.jones@example.com", phone: "456-123-7890" },
];

const initialTransactions: Transaction[] = [
  { id: "t1", clientId: "1", principal: 1000, interest: 100, dueDate: new Date(), status: 'pending' },
  { id: "t2", clientId: "2", principal: 5000, interest: 250, dueDate: new Date(new Date().setDate(new Date().getDate() + 5)), status: 'pending' },
  { id: "t3", clientId: "1", principal: 200, interest: 10, dueDate: new Date(new Date().setDate(new Date().getDate() - 10)), status: 'paid' },
  { id: "t4", clientId: "3", principal: 1500, interest: 75, dueDate: new Date(), status: 'pending' },
];

export default function Home() {
  const [clients, setClients] = useState<Client[]>(initialClients);
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [isAddClientOpen, setAddClientOpen] = useState(false);
  const [isAddTransactionOpen, setAddTransactionOpen] = useState(false);

  const handleAddClient = (client: Omit<Client, 'id'>) => {
    const newClient = { ...client, id: (clients.length + 1).toString() };
    setClients(prev => [...prev, newClient]);
  };

  const handleAddTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction = { ...transaction, id: `t${transactions.length + 1}` };
    setTransactions(prev => [...prev, newTransaction]);
  };

  const handleUpdateTransactionStatus = (id: string, status: 'paid' | 'pending') => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, status } : t));
  };
  
  const transactionsWithClient: TransactionWithClient[] = useMemo(() => {
    const clientMap = new Map(clients.map(c => [c.id, c.name]));
    return transactions.map(t => ({
      ...t,
      clientName: clientMap.get(t.clientId) || "Unknown Client"
    })).sort((a, b) => b.dueDate.getTime() - a.dueDate.getTime());
  }, [clients, transactions]);

  const stats = useMemo(() => {
    const totalOutstanding = transactions
      .filter(t => t.status === 'pending')
      .reduce((sum, t) => sum + t.principal + t.interest, 0);
    const totalPaid = transactions
      .filter(t => t.status === 'paid')
      .reduce((sum, t) => sum + t.principal + t.interest, 0);
    
    return { totalOutstanding, totalPaid };
  }, [transactions]);

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <PageHeader
        onAddClient={() => setAddClientOpen(true)}
        onAddTransaction={() => setAddTransactionOpen(true)}
      />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
          <StatCard
            title="Total Outstanding"
            value={formatCurrency(stats.totalOutstanding)}
            icon={TrendingUp}
            description="Total amount yet to be paid"
          />
          <StatCard
            title="Total Clients"
            value={clients.length.toString()}
            icon={Users}
            description="Number of active clients"
          />
          <StatCard
            title="Total Paid"
            value={formatCurrency(stats.totalPaid)}
            icon={TrendingDown}
            description="Total amount collected"
          />
          <StatCard
            title="Pending Loans"
            value={transactions.filter(t => t.status === 'pending').length.toString()}
            icon={DollarSign}
            description="Number of active loans"
          />
        </div>
        <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
          <DueToday transactions={transactionsWithClient} />
          <TransactionList 
            transactions={transactionsWithClient}
            onUpdateStatus={handleUpdateTransactionStatus}
          />
        </div>
      </main>
      <AddClientDialog
        isOpen={isAddClientOpen}
        onOpenChange={setAddClientOpen}
        onAddClient={handleAddClient}
      />
      <AddTransactionDialog
        isOpen={isAddTransactionOpen}
        onOpenChange={setAddTransactionOpen}
        onAddTransaction={handleAddTransaction}
        clients={clients}
      />
    </div>
  );
}
