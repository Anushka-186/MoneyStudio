
"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FileDown, MoreHorizontal, CheckCircle, XCircle, CalendarClock, Wallet, Search } from "lucide-react";
import type { TransactionWithClient } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Input } from "./ui/input";

type TransactionListProps = {
  transactions: TransactionWithClient[];
  onUpdateStatus: (id: string, status: 'paid' | 'pending') => void;
  onAlterDate: (id: string) => void;
  onAddPayment: (id: string) => void;
  filterValue: string;
  onFilterChange: (value: string) => void;
};

export function TransactionList({ transactions, onUpdateStatus, onAlterDate, onAddPayment, filterValue, onFilterChange }: TransactionListProps) {
  const { toast } = useToast();

  const handleExport = () => {
    const outstanding = transactions.filter(t => t.status === 'pending');
    if (outstanding.length === 0) {
      toast({
        title: "No data to export",
        description: "There are no outstanding loans to export.",
      });
      return;
    }

    const headers = ['Client Name', 'Due Date', 'Principal', 'Interest', 'Total Amount', 'Paid Amount', 'Remaining Balance'];
    const csvContent = [
      headers.join(','),
      ...outstanding.map(t => {
        const totalAmount = t.principal + t.interest;
        const paidAmount = (t.payments || []).reduce((sum, p) => sum + p.amount, 0);
        const remainingBalance = totalAmount - paidAmount;
        const dueDate = t.dueDate instanceof Date ? t.dueDate : t.dueDate.toDate();
        return [
          `"${t.clientName.replace(/"/g, '""')}"`,
          formatDate(dueDate),
          t.principal,
          t.interest,
          totalAmount,
          paidAmount,
          remainingBalance
        ].join(',')
      })
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'outstanding_loans.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: "Export Successful",
      description: "Outstanding loans have been exported to CSV.",
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="grid gap-2">
              <CardTitle>Transactions</CardTitle>
              <CardDescription>
                A list of all recent loan transactions.
              </CardDescription>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Filter by client..."
                    value={filterValue}
                    onChange={(e) => onFilterChange(e.target.value)}
                    className="pl-8 sm:w-[200px] lg:w-[250px]"
                  />
              </div>
              <Button onClick={handleExport} size="sm" className="gap-1">
                <FileDown className="h-4 w-4" />
                Export CSV
              </Button>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead className="hidden sm:table-cell">Due Date</TableHead>
              <TableHead className="text-right">Remaining</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.length > 0 ? (
              transactions.map((t) => {
                const totalPayments = (t.payments || []).reduce((sum, p) => sum + p.amount, 0);
                const remainingBalance = t.principal + t.interest - totalPayments;
                const dueDate = t.dueDate instanceof Date ? t.dueDate : t.dueDate.toDate();
                return (
                <TableRow key={t.id}>
                  <TableCell>
                    <div className="font-medium">{t.clientName}</div>
                    <div className="hidden text-sm text-muted-foreground sm:inline">
                      Principal: {formatCurrency(t.principal)}
                    </div>
                    <div className="hidden text-sm text-muted-foreground sm:inline">
                      Interest: {formatCurrency(t.interest)} {t.interestRate != null ? `(${t.interestRate}% p.a.)` : ''}
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{formatDate(dueDate)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(remainingBalance)}</TableCell>
                  <TableCell className="text-center">
                    <Badge variant={t.status === 'paid' ? 'secondary' : 'destructive'} className={t.status === 'paid' ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300" : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"}>
                      {t.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        {t.status === 'pending' && (
                          <>
                            <DropdownMenuItem onSelect={() => onAddPayment(t.id)}>
                              <Wallet className="mr-2 h-4 w-4" />
                              Record Payment
                            </DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => onAlterDate(t.id)}>
                              <CalendarClock className="mr-2 h-4 w-4" />
                              Alter Date
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onSelect={() => onUpdateStatus(t.id, 'paid')}>
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Mark as Paid
                            </DropdownMenuItem>
                          </>
                        )}
                        {t.status === 'paid' && (
                          <DropdownMenuItem onSelect={() => onUpdateStatus(t.id, 'pending')}>
                            <XCircle className="mr-2 h-4 w-4" />
                            Mark as Pending
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )})
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  No results found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
