"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, Wallet } from "lucide-react";
import type { TransactionWithClient } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

type DueTodayProps = {
  transactions: TransactionWithClient[];
};

export function DueToday({ transactions }: DueTodayProps) {
  const [dueTodayTransactions, setDueTodayTransactions] = useState<TransactionWithClient[]>([]);

  useEffect(() => {
    const today = new Date();
    const filteredTransactions = transactions.filter(
      (t) =>
        t.status === 'pending' &&
        new Date(t.dueDate).toDateString() === today.toDateString()
    );
    setDueTodayTransactions(filteredTransactions);
  }, [transactions]);

  return (
    <Card className="xl:col-span-1">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg font-medium flex items-center gap-2">
          <Bell className="h-5 w-5 text-primary" />
          <span>Payments Due Today</span>
        </CardTitle>
        <Badge variant="secondary" className="bg-accent text-accent-foreground">{dueTodayTransactions.length}</Badge>
      </CardHeader>
      <CardContent className="mt-4">
        {dueTodayTransactions.length > 0 ? (
          <ul className="space-y-4">
            {dueTodayTransactions.map((t) => {
              const totalPayments = (t.payments || []).reduce((sum, p) => sum + p.amount, 0);
              const remainingBalance = t.principal + t.interest - totalPayments;
              
              if (remainingBalance <= 0) return null;

              return (
              <li key={t.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-background rounded-full border">
                    <Wallet className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-card-foreground">{t.clientName}</p>
                    <p className="text-sm text-muted-foreground">Principal: {formatCurrency(t.principal)}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg text-primary">{formatCurrency(remainingBalance)}</p>
                </div>
              </li>
            )})}
          </ul>
        ) : (
          <div className="text-center py-10">
            <p className="text-muted-foreground">No payments due today. All clear!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
