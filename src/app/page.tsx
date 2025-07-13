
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
import type { Client, Transaction, TransactionWithClient, Payment, ClientFromFirestore, TransactionFromFirestore } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { differenceInCalendarDays } from "date-fns";
import { Button } from "@/components/ui/button";
import { ClientListDialog } from "@/components/ClientListDialog";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, addDoc, updateDoc, doc, Timestamp, writeBatch, getDocs, query, where } from "firebase/firestore";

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
    const unsubscribeClients = onSnapshot(collection(db, "clients"), (snapshot) => {
      const clientsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Client));
      setClients(clientsData);
    });

    const unsubscribeTransactions = onSnapshot(collection(db, "transactions"), (snapshot) => {
      const transactionsData = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          dueDate: (data.dueDate as Timestamp).toDate(),
          creationDate: (data.creationDate as Timestamp).toDate(),
          payments: (data.payments || []).map((p: any) => ({ ...p, date: (p.date as Timestamp).toDate() })),
        } as Transaction;
      });
      setTransactions(transactionsData);
    });

    return () => {
      unsubscribeClients();
      unsubscribeTransactions();
    };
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


  const handleAddClient = async (client: ClientFromFirestore) => {
    const q = query(collection(db, "clients"), where("name", "==", client.name));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      const existingClient = { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() } as Client;
      toast({
        title: "Client Exists",
        description: `"${client.name}" already exists. Opening a new transaction for them.`,
      });
      setAddClientOpen(false);
      setPreselectedClientId(existingClient.id);
      setAddTransactionOpen(true);
    } else {
      const newClientRef = await addDoc(collection(db, "clients"), client);
      toast({
        title: "Client Added",
        description: `${client.name} has been successfully added.`,
      });
      setAddClientOpen(false);

      if (isAddingClientFromTransaction) {
        setPreselectedClientId(newClientRef.id);
        setAddTransactionOpen(true);
        setIsAddingClientFromTransaction(false);
      }
    }
  };

  const handleAddTransaction = async (transaction: Omit<Transaction, "id" | "payments" | "creationDate">) => {
    const q = query(collection(db, "transactions"), where("clientId", "==", transaction.clientId), where("status", "==", "pending"));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const existingLoanDoc = querySnapshot.docs[0];
      const existingLoan = existingLoanDoc.data() as Transaction;
      const loanRef = doc(db, "transactions", existingLoanDoc.id);

      await updateDoc(loanRef, {
        principal: existingLoan.principal + transaction.principal,
        interest: existingLoan.interest + transaction.interest,
        dueDate: transaction.dueDate,
        interestType: 'amount', 
        interestRate: undefined,
      });

      toast({
        title: "Loan Updated",
        description: `The new amount has been added to the client's existing pending loan.`,
      });
    } else {
      const newTransaction: TransactionFromFirestore = { ...transaction, creationDate: new Date(), payments: [] };
      await addDoc(collection(db, "transactions"), newTransaction);
      toast({
        title: "Transaction Added",
        description: "The new loan has been successfully recorded.",
      });
    }
  };

  const handleUpdateTransactionStatus = async (id: string, status: 'paid' | 'pending') => {
    const transactionRef = doc(db, "transactions", id);
    await updateDoc(transactionRef, { status });
  };

  const handleOpenAddPayment = (transactionId: string | null) => {
    setSelectedTransactionId(transactionId);
    setAddPaymentOpen(true);
  };
  
  const handleAddPayment = async ({ transactionId, amount }: { transactionId: string; amount: number }) => {
    if (!transactionId) return;

    const transactionRef = doc(db, "transactions", transactionId);
    const transaction = transactions.find(t => t.id === transactionId);
    if (!transaction) return;

    const newPayment: Payment = { id: `p${(transaction.payments?.length || 0) + 1}`, amount, date: new Date() };
    const updatedPayments = [...(transaction.payments || []), newPayment];
    const totalPaid = updatedPayments.reduce((sum, p) => sum + p.amount, 0);
    const totalDue = transaction.principal + transaction.interest;
    const status = totalPaid >= totalDue ? 'paid' : 'pending';
    
    // Firestore expects plain objects, so convert Dates to Timestamps for payments
    const paymentsForFirestore = updatedPayments.map(p => ({ ...p, date: Timestamp.fromDate(p.date instanceof Date ? p.date : p.date.toDate()) }));

    await updateDoc(transactionRef, { payments: paymentsForFirestore, status });
  };

  const handleAlterDate = async ({ newDate, recalculateInterest }: { newDate: Date; recalculateInterest: boolean }) => {
    if (!selectedTransactionId) return;
    const transactionRef = doc(db, "transactions", selectedTransactionId);
    const transaction = transactions.find(t => t.id === selectedTransactionId);
    if (!transaction) return;

    let updateData: any = { dueDate: newDate };
    
    const creationDate = transaction.creationDate instanceof Date ? transaction.creationDate : transaction.creationDate.toDate();

    if (recalculateInterest && transaction.interestType === 'rate' && transaction.interestRate) {
      const daysDiff = differenceInCalendarDays(newDate, creationDate);
      if (daysDiff >= 0) {
        const annualRateAsDecimal = transaction.interestRate / 100;
        let newInterest = transaction.principal * annualRateAsDecimal * (daysDiff / 365);
        newInterest = Math.ceil(newInterest);
        updateData.interest = newInterest;
      }
    }
    await updateDoc(transactionRef, updateData);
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
