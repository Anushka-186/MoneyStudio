
"use client";

import { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { Client, Transaction } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ArrowLeft, Search } from "lucide-react";

type ClientListDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  clients: Client[];
  transactions: Transaction[];
};

export function ClientListDialog({ isOpen, onOpenChange, clients, transactions }: ClientListDialogProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const filteredClients = useMemo(() => {
    if (!searchTerm) return clients;
    return clients.filter(client =>
      client.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [clients, searchTerm]);
  
  const clientTransactions = useMemo(() => {
      if (!selectedClient) return [];
      return transactions.filter(t => t.clientId === selectedClient.id)
          .sort((a, b) => {
              const dateA = a.dueDate instanceof Date ? a.dueDate : a.dueDate.toDate();
              const dateB = b.dueDate instanceof Date ? b.dueDate : b.dueDate.toDate();
              return dateB.getTime() - dateA.getTime();
          });
  }, [selectedClient, transactions]);

  const handleClose = (open: boolean) => {
    if (!open) {
      // Reset state on close
      setSelectedClient(null);
      setSearchTerm("");
    }
    onOpenChange(open);
  };
  
  const getInitials = (name: string) => {
    const names = name.split(' ');
    const initials = names.map(n => n[0]).join('');
    return initials.slice(0, 2).toUpperCase();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>
            {selectedClient ? `Details for ${selectedClient.name}` : "All Clients"}
          </DialogTitle>
          <DialogDescription>
             {selectedClient ? `View contact details and transaction history.` : "Search for a client to see their details."}
          </DialogDescription>
        </DialogHeader>

        {selectedClient ? (
          <div className="flex-1 flex flex-col min-h-0">
             <div className="flex items-center gap-4 mb-4">
                <Button variant="outline" size="icon" onClick={() => setSelectedClient(null)}>
                    <ArrowLeft className="h-4 w-4" />
                    <span className="sr-only">Back to list</span>
                </Button>
                <div>
                    <h3 className="font-semibold">{selectedClient.name}</h3>
                    <p className="text-sm text-muted-foreground">{selectedClient.phone}</p>
                    <p className="text-sm text-muted-foreground">{selectedClient.address}</p>
                </div>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Transaction History</CardTitle>
                </CardHeader>
                <CardContent>
                    <ScrollArea className="h-[45vh]">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Due Date</TableHead>
                                    <TableHead className="hidden sm:table-cell">Principal</TableHead>
                                    <TableHead className="hidden sm:table-cell">Interest</TableHead>
                                    <TableHead className="text-right">Remaining</TableHead>
                                    <TableHead className="text-center">Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {clientTransactions.length > 0 ? clientTransactions.map(t => {
                                    const totalPayments = (t.payments || []).reduce((sum, p) => sum + p.amount, 0);
                                    const remainingBalance = t.principal + t.interest - totalPayments;
                                    const dueDate = t.dueDate instanceof Date ? t.dueDate : t.dueDate.toDate();
                                    return (
                                        <TableRow key={t.id}>
                                            <TableCell>{formatDate(dueDate)}</TableCell>
                                            <TableCell className="hidden sm:table-cell">{formatCurrency(t.principal)}</TableCell>
                                            <TableCell className="hidden sm:table-cell">{formatCurrency(t.interest)}</TableCell>
                                            <TableCell className="text-right">{formatCurrency(remainingBalance)}</TableCell>
                                            <TableCell className="text-center">
                                                <Badge variant={t.status === 'paid' ? 'secondary' : 'destructive'} className={t.status === 'paid' ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300" : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"}>
                                                    {t.status}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    );
                                }) : (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                                            No transactions found for this client.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </ScrollArea>
                </CardContent>
            </Card>

          </div>
        ) : (
          <>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <ScrollArea className="flex-1 mt-4 border rounded-md">
              <div className="p-2 space-y-1">
                {filteredClients.length > 0 ? (
                  filteredClients.map(client => (
                    <div
                      key={client.id}
                      className="flex items-center gap-4 p-2 rounded-md hover:bg-secondary cursor-pointer"
                      onClick={() => setSelectedClient(client)}
                    >
                      <Avatar>
                        <AvatarFallback>{getInitials(client.name)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold">{client.name}</p>
                        <p className="text-sm text-muted-foreground">{client.phone}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground p-8">No clients found.</p>
                )}
              </div>
            </ScrollArea>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
