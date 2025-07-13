
"use client";

import { useState, useMemo, useEffect } from "react";
import { DollarSign, Users, TrendingUp, TrendingDown, Wallet, PlusCircle } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { DueToday } from "@/components/DueToday";
import { TransactionList } from "@/components/TransactionList";
import { AddClientDialog } from "@/components/AddClientDialog";
import { AddTransactionDialog } from "@/components/AddTransactionDialog";
import { AddPaymentDialog } from "@/components/AddPaymentDialog";
import { AlterDateDialog } from "@/components/AlterDateDialog";
import type { Client, Transaction, TransactionWithClient, Payment } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { differenceInCalendarDays } from "date-fns";
import { Button } from "@/components/ui/button";
import { ClientListDialog } from "@/components/ClientListDialog";

export default function Home() {
  const [clients, setClients] = useState<Client[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isAddClientOpen, setAddClientOpen] = useState(false);
  const [isClientListOpen, setClientListOpen] = useState(false);
  const [isAddTransactionOpen, setAddTransactionOpen] = useState(false);
  const [isAddPaymentOpen, setAddPaymentOpen] = useState(false);
  const [isAlterDateOpen, setAlterDateOpen] = useState(false);
  const [selectedTransactionId, setSelectedTransactionId] = useState<string | null>(null);
  const [preselectedClientId, setPreselectedClientId] = useState<string | null>(null);
  const [isAddingClientFromTransaction, setIsAddingClientFromTransaction] = useState(false);
  const [transactionFilter, setTransactionFilter] = useState('');
  const [selectedDueDate, setSelectedDueDate] = useState(new Date());
  const { toast } = useToast();

  useEffect(() => {
    const initialClients: Client[] = [
      { id: "1", name: "John Doe", phone: "9876543210", address: "123 Main St, Mumbai" },
      { id: "2", name: "Jane Smith", phone: "9876543211", address: "456 Park Ave, Delhi" },
      { id: "3", name: "Peter Jones", phone: "9876543212", address: "789 Ocean Blvd, Chennai" },
    ];
    setClients(initialClients);

    const today = new Date();
    const initialTransactions: Transaction[] = [
      // Due Today
      { id: "t1", clientId: "1", principal: 1000, interest: 100, dueDate: new Date(today), creationDate: new Date(new Date().setDate(today.getDate() - 30)), status: 'pending', payments: [] },
      // Due in the future
      { id: "t2", clientId: "2", principal: 5000, interest: 250, dueDate: new Date(new Date().setDate(today.getDate() + 5)), creationDate: new Date(), status: 'pending', payments: [] },
      // Paid
      { id: "t3", clientId: "1", principal: 200, interest: 10, dueDate: new Date(new Date().setDate(today.getDate() - 10)), creationDate: new Date(new Date().setDate(today.getDate() - 40)), status: 'paid', payments: [] },
       // Due Today
      { id: "t4", clientId: "3", principal: 1500, interest: 75, dueDate: new Date(today), creationDate: new Date(new Date().setDate(today.getDate() - 20)), status: 'pending', payments: [], interestType: 'rate', interestRate: 12 },
      // Missed - 1 day ago
      { id: "t5", clientId: "2", principal: 700, interest: 70, dueDate: new Date(new Date().setDate(today.getDate() - 1)), creationDate: new Date(new Date().setDate(today.getDate() - 15)), status: 'pending', payments: [] },
      // Missed - 2 days ago
      { id: "t6", clientId: "3", principal: 300, interest: 30, dueDate: new Date(new Date().setDate(today.getDate() - 2)), creationDate: new Date(new Date().setDate(today.getDate() - 25)), status: 'pending', payments: [] },
      // Missed - 3 days ago
      { id: "t7", clientId: "1", principal: 900, interest: 90, dueDate: new Date(new Date().setDate(today.getDate() - 3)), creationDate: new Date(new Date().setDate(today.getDate() - 35)), status: 'pending', payments: [] },
       // Missed - 4 days ago (should not show up in missed list)
      { id: "t8", clientId: "2", principal: 100, interest: 10, dueDate: new Date(new Date().setDate(today.getDate() - 4)), creationDate: new Date(new Date().setDate(today.getDate() - 45)), status: 'pending', payments: [] },
    ];
    setTransactions(initialTransactions);
  }, []);

  const transactionsWithClient = useMemo(() => {
    const clientMap = new Map(clients.map(c => [c.id, c.name]));
    return transactions
      .map(t => ({
        ...t,
        clientName: clientMap.get(t.clientId) || "Unknown Client"
      }))
  }, [clients, transactions]);

  const sortedTransactionsWithClient = useMemo(() => {
    return [...transactionsWithClient].sort((a, b) => {
        const dateA = a.creationDate instanceof Date ? a.creationDate : a.creationDate.toDate();
        const dateB = b.creationDate instanceof Date ? b.creationDate : b.creationDate.toDate();
        return dateB.getTime() - dateA.getTime();
    });
  }, [transactionsWithClient]);


  const handleAddClient = (client: Omit<Client, 'id'>) => {
    const existingClient = clients.find(
      (c) => c.name.toLowerCase() === client.name.toLowerCase()
    );

    if (existingClient) {
      toast({
        title: "Client Exists",
        description: `"${client.name}" already exists. Opening a new transaction for them.`,
      });
      setAddClientOpen(false);
      setPreselectedClientId(existingClient.id);
      setAddTransactionOpen(true);
    } else {
      const newClient = { ...client, id: (clients.length + 1).toString() };
      setClients(prev => [...prev, newClient]);
      toast({
        title: "Client Added",
        description: `${client.name} has been successfully added.`,
      });
      setAddClientOpen(false);

      if (isAddingClientFromTransaction) {
        setPreselectedClientId(newClient.id);
        setAddTransactionOpen(true);
        setIsAddingClientFromTransaction(false);
      }
    }
  };

  const handleAddTransaction = (transaction: Omit<Transaction, 'id' | 'payments' | 'creationDate'>) => {
    const existingPendingLoan = transactions.find(
      (t) => t.clientId === transaction.clientId && t.status === 'pending'
    );

    if (existingPendingLoan) {
      setTransactions(prev => prev.map(t => {
        if (t.id === existingPendingLoan.id) {
          return {
            ...t,
            principal: t.principal + transaction.principal,
            interest: t.interest + transaction.interest,
            dueDate: transaction.dueDate,
            interestType: 'amount', 
            interestRate: undefined,
          };
        }
        return t;
      }));
      toast({
        title: "Loan Updated",
        description: `The new amount has been added to the client's existing pending loan.`,
      });
    } else {
      const newTransaction: Transaction = { ...transaction, id: `t${transactions.length + 1}`, creationDate: new Date(), payments: [] };
      setTransactions(prev => [...prev, newTransaction]);
      toast({
        title: "Transaction Added",
        description: "The new loan has been successfully recorded.",
      });
    }
  };

  const handleUpdateTransactionStatus = (id: string, status: 'paid' | 'pending') => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, status } : t));
  };

  const handleOpenAddPayment = (transactionId: string | null) => {
    setSelectedTransactionId(transactionId);
    setAddPaymentOpen(true);
  };
  
  const handleAddPayment = ({ transactionId, amount }: { transactionId: string; amount: number }) => {
    if (!transactionId) return;

    setTransactions(prev => prev.map(t => {
      if (t.id === transactionId) {
        const newPayment: Payment = { id: `p${(t.payments?.length || 0) + 1}`, amount, date: new Date() };
        const updatedPayments = [...(t.payments || []), newPayment];
        const totalPaid = updatedPayments.reduce((sum, p) => sum + p.amount, 0);
        const totalDue = t.principal + t.interest;
        const status = totalPaid >= totalDue ? 'paid' : 'pending';
        return { ...t, payments: updatedPayments, status };
      }
      return t;
    }));
  };

  const handleAlterDate = ({ newDate, recalculateInterest }: { newDate: Date; recalculateInterest: boolean }) => {
    if (!selectedTransactionId) return;
    setTransactions(prev => prev.map(t => {
      if (t.id === selectedTransactionId) {
        const creationDate = t.creationDate instanceof Date ? t.creationDate : t.creationDate.toDate();
        if (recalculateInterest && t.interestType === 'rate' && t.interestRate) {
          const daysDiff = differenceInCalendarDays(newDate, creationDate);
          if (daysDiff >= 0) {
            const annualRateAsDecimal = t.interestRate / 100;
            let newInterest = t.principal * annualRateAsDecimal * (daysDiff / 365);
            newInterest = Math.ceil(newInterest);
            return { ...t, dueDate: newDate, interest: newInterest };
          }
        }
        return { ...t, dueDate: newDate };
      }
      return t;
    }));
  };

  const handleOpenAlterDate = (transactionId: string) => {
    setSelectedTransactionId(transactionId);
    setAlterDateOpen(true);
  }

  const handleInitiateAddClientFromTransaction = () => {
    setAddTransactionOpen(false);
    setIsAddingClientFromTransaction(true);
    setAddClientOpen(true);
  };
  
  const filteredTransactions = useMemo(() => {
    if (!transactionFilter) {
      return sortedTransactionsWithClient;
    }
    return sortedTransactionsWithClient.filter(t =>
      t.clientName.toLowerCase().includes(transactionFilter.toLowerCase())
    );
  }, [sortedTransactionsWithClient, transactionFilter]);

  const stats = useMemo(() => {
    let totalOutstanding = 0;
    let totalPaid = 0;

    transactions.forEach(t => {
        const totalLoanAmount = t.principal + t.interest;
        const paymentsTotal = (t.payments || []).reduce((sum, p) => sum + p.amount, 0);

        if (t.status === 'paid') {
            totalPaid += totalLoanAmount;
        } else {
            totalOutstanding += totalLoanAmount - paymentsTotal;
            totalPaid += paymentsTotal;
        }
    });

    return { totalOutstanding, totalPaid };
  }, [transactions]);
  
  const selectedTransaction = useMemo(() => 
    transactionsWithClient.find(t => t.id === selectedTransactionId)
  , [transactionsWithClient, selectedTransactionId]);

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <PageHeader
        onAddClient={() => setAddClientOpen(true)}
        onAddPayment={() => handleOpenAddPayment(null)}
      />
      <main className="flex flex-1 flex-col gap-4 p-4 sm:gap-6 sm:p-6 md:gap-8 md:p-8">
        <DueToday
          transactions={transactionsWithClient}
          selectedDate={selectedDueDate}
          onDateChange={setSelectedDueDate}
        />
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 md:gap-8">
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
            onClick={() => setClientListOpen(true)}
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
            icon={Wallet}
            description="Number of active loans"
          />
        </div>
        <div className="grid gap-4 md:gap-8">
          <TransactionList 
            transactions={filteredTransactions}
            onUpdateStatus={handleUpdateTransactionStatus}
            onAlterDate={handleOpenAlterDate}
            onAddPayment={(id) => handleOpenAddPayment(id)}
            filterValue={transactionFilter}
            onFilterChange={setTransactionFilter}
          />
        </div>
      </main>
      <AddClientDialog
        isOpen={isAddClientOpen}
        onOpenChange={(isOpen) => {
          setAddClientOpen(isOpen);
          if (!isOpen && isAddingClientFromTransaction) {
            setAddTransactionOpen(true);
            setIsAddingClientFromTransaction(false);
          }
        }}
        onAddClient={handleAddClient}
      />
      <AddTransactionDialog
        isOpen={isAddTransactionOpen}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setPreselectedClientId(null);
          }
          setAddTransactionOpen(isOpen);
        }}
        onAddTransaction={handleAddTransaction}
        clients={clients}
        preselectedClientId={preselectedClientId}
        onAddNewClient={handleInitiateAddClientFromTransaction}
      />
      <AddPaymentDialog
        isOpen={isAddPaymentOpen}
        onOpenChange={setAddPaymentOpen}
        onAddPayment={handleAddPayment}
        clients={clients}
        transactions={transactionsWithClient}
        transaction={selectedTransaction}
      />
      <AlterDateDialog
        isOpen={isAlterDateOpen}
        onOpenChange={setAlterDateOpen}
        onAlterDate={handleAlterDate}
        transaction={selectedTransaction}
      />
      <ClientListDialog
        isOpen={isClientListOpen}
        onOpenChange={setClientListOpen}
        clients={clients}
        transactions={transactions}
      />
      <Button
        onClick={() => {
          setPreselectedClientId(null);
          setAddTransactionOpen(true);
        }}
        className="fixed bottom-8 right-8 z-40 rounded-lg bg-primary/90 text-primary-foreground shadow-lg hover:bg-primary"
      >
        <PlusCircle />
        <span>New Transaction</span>
      </Button>
    </div>
  );
}
