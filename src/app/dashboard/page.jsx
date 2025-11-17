
"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from 'next/navigation';
import { useAuth } from "@/components/auth-provider";
import { DollarSign, Users, TrendingUp, TrendingDown, Wallet, PlusCircle } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { DueToday } from "@/components/DueToday";
import { TransactionList } from "@/components/TransactionList";
import { AddClientDialog } from "@/components/AddClientDialog";
import { AddTransactionDialog } from "@/components/AddTransactionDialog";
import { AddPaymentDialog } from "@/components/AddPaymentDialog";
import { AlterDateDialog } from "@/components/AlterDateDialog";
import { formatCurrency } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { differenceInCalendarDays } from "date-fns";
import { Button } from "@/components/ui/button";
import { ClientListDialog } from "@/components/ClientListDialog";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, addDoc, updateDoc, doc, Timestamp, getDocs, query, where } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  
  const [clients, setClients] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isAddClientOpen, setAddClientOpen] = useState(false);
  const [isClientListOpen, setClientListOpen] = useState(false);
  const [isAddTransactionOpen, setAddTransactionOpen] = useState(false);
  const [isAddPaymentOpen, setAddPaymentOpen] = useState(false);
  const [isAlterDateOpen, setAlterDateOpen] = useState(false);
  const [selectedTransactionId, setSelectedTransactionId] = useState(null);
  const [preselectedClientId, setPreselectedClientId] = useState(null);
  const [isAddingClientFromTransaction, setIsAddingClientFromTransaction] = useState(false);
  const [transactionFilter, setTransactionFilter] = useState('');
  const [selectedDueDate, setSelectedDueDate] = useState(new Date());
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      const userClientsCollection = collection(db, "users", user.uid, "clients");
      const userTransactionsCollection = collection(db, "users", user.uid, "transactions");

      const unsubscribeClients = onSnapshot(userClientsCollection, (snapshot) => {
        const clientsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setClients(clientsData);
        setLoading(false);
      }, () => setLoading(false));

      const unsubscribeTransactions = onSnapshot(userTransactionsCollection, (snapshot) => {
        const transactionsData = snapshot.docs.map(doc => {
          const data = doc.data();
          const creationDate = data.creationDate?.toDate ? data.creationDate.toDate() : new Date();
          const dueDate = data.dueDate?.toDate ? data.dueDate.toDate() : new Date();
          return {
            id: doc.id,
            ...data,
            dueDate: dueDate,
            creationDate: creationDate,
            payments: (data.payments || []).map((p) => ({ ...p, date: p.date?.toDate ? p.date.toDate() : new Date() })),
          };
        });
        setTransactions(transactionsData);
      }, () => setLoading(false));

      return () => {
        unsubscribeClients();
        unsubscribeTransactions();
      };
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, authLoading]);

  const transactionsWithClient = useMemo(() => {
    const clientMap = new Map(clients.map(c => [c.id, c.name]));
    return transactions
      .map(t => ({
        ...t,
        clientName: clientMap.get(t.clientId) || "Unknown Client"
      }));
  }, [clients, transactions]);

  const sortedTransactionsWithClient = useMemo(() => {
    return [...transactionsWithClient].sort((a, b) => {
        const dateA = a.creationDate;
        const dateB = b.creationDate;
        return dateB.getTime() - dateA.getTime();
    });
  }, [transactionsWithClient]);


  const getCollectionRef = (collectionName) => {
    if (!user) throw new Error("User not authenticated");
    return collection(db, "users", user.uid, collectionName);
  }

  const getDocRef = (collectionName, docId) => {
    if (!user) throw new Error("User not authenticated");
    return doc(db, "users", user.uid, collectionName, docId);
  }

  const handleAddClient = async (client) => {
    const clientsRef = getCollectionRef("clients");
    const q = query(clientsRef, where("name", "==", client.name));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      const existingClient = { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() };
      toast({
        title: "Client Exists",
        description: `"${client.name}" already exists. Opening a new transaction for them.`,
      });
      setAddClientOpen(false);
      setPreselectedClientId(existingClient.id);
      setAddTransactionOpen(true);
    } else {
      const newClientRef = await addDoc(clientsRef, client);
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

  const handleAddTransaction = async (transaction) => {
    const transactionsRef = getCollectionRef("transactions");
    const q = query(transactionsRef, where("clientId", "==", transaction.clientId), where("status", "==", "pending"));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const existingLoanDoc = querySnapshot.docs[0];
      const existingLoan = existingLoanDoc.data();
      const loanRef = getDocRef("transactions", existingLoanDoc.id);

      await updateDoc(loanRef, {
        principal: existingLoan.principal + transaction.principal,
        interest: existingLoan.interest + transaction.interest,
        dueDate: Timestamp.fromDate(transaction.dueDate),
        interestType: 'amount', 
        interestRate: undefined,
      });

      toast({
        title: "Loan Updated",
        description: `The new amount has been added to the client's existing pending loan.`,
      });
    } else {
      const newTransaction = { 
        ...transaction, 
        creationDate: Timestamp.now(), 
        dueDate: Timestamp.fromDate(transaction.dueDate),
        payments: [] 
      };
      await addDoc(transactionsRef, newTransaction);
      toast({
        title: "Transaction Added",
        description: "The new loan has been successfully recorded.",
      });
    }
  };

  const handleUpdateTransactionStatus = async (id, status) => {
    const transactionRef = getDocRef("transactions", id);
    await updateDoc(transactionRef, { status });
  };

  const handleOpenAddPayment = (transactionId) => {
    setSelectedTransactionId(transactionId);
    setAddPaymentOpen(true);
  };
  
  const handleAddPayment = async ({ transactionId, amount }) => {
    if (!transactionId) return;

    const transactionRef = getDocRef("transactions", transactionId);
    const transaction = transactions.find(t => t.id === transactionId);
    if (!transaction) return;

    const newPayment = { id: `p${(transaction.payments?.length || 0) + 1}`, amount, date: Timestamp.now() };
    const updatedPayments = [...(transaction.payments || []), newPayment];
    const totalPaid = updatedPayments.reduce((sum, p) => sum + p.amount, 0);
    const totalDue = transaction.principal + transaction.interest;
    const status = totalPaid >= totalDue ? 'paid' : 'pending';
    
    await updateDoc(transactionRef, { payments: updatedPayments, status });
  };

  const handleAlterDate = async ({ newDate, recalculateInterest }) => {
    if (!selectedTransactionId) return;
    const transactionRef = getDocRef("transactions", selectedTransactionId);
    const transaction = transactions.find(t => t.id === selectedTransactionId);
    if (!transaction) return;

    let updateData = { dueDate: Timestamp.fromDate(newDate) };
    
    const creationDate = transaction.creationDate;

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

  const handleOpenAlterDate = (transactionId) => {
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

  if (authLoading || (loading && !clients.length)) {
    return (
      <div className="flex min-h-screen w-full flex-col bg-muted/40 p-4 sm:p-6 md:p-8">
        <div className="flex flex-col gap-2 border-b bg-background p-4 sticky top-0 z-30">
          <Skeleton className="h-8 w-32 mx-auto" />
          <Skeleton className="h-4 w-48 mx-auto" />
        </div>
        <main className="flex flex-1 flex-col gap-4 p-4 sm:gap-6 sm:p-6 md:gap-8 md:p-8">
          <Skeleton className="h-48 w-full" />
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 md:gap-8">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
          <Skeleton className="h-96 w-full" />
        </main>
      </div>
    )
  }

  if (!user) {
    return null; // or a login prompt
  }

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
