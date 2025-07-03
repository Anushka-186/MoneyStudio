
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Bell, Wallet, Calendar as CalendarIcon } from "lucide-react";
import type { TransactionWithClient } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { differenceInCalendarDays } from "date-fns";

type DueTodayProps = {
  transactions: TransactionWithClient[];
  selectedDate: Date;
  onDateChange: (date: Date) => void;
};

export function DueToday({ transactions, selectedDate, onDateChange }: DueTodayProps) {
  const [dueTransactions, setDueTransactions] = useState<TransactionWithClient[]>([]);
  const [totalDueAmount, setTotalDueAmount] = useState(0);
  const [isCalendarOpen, setCalendarOpen] = useState(false);

  useEffect(() => {
    const filtered = transactions.filter((t) => {
      if (t.status !== 'pending') return false;
      const daysDifference = differenceInCalendarDays(selectedDate, t.dueDate);
      // Show if due date is today, or up to 3 days in the past (missed payments)
      return daysDifference >= 0 && daysDifference <= 3;
    });

    const total = filtered.reduce((sum, t) => {
      const paymentsTotal = (t.payments || []).reduce((s, p) => s + p.amount, 0);
      const remainingBalance = t.principal + t.interest - paymentsTotal;
      return sum + (remainingBalance > 0 ? remainingBalance : 0);
    }, 0);

    setDueTransactions(filtered);
    setTotalDueAmount(total);

  }, [transactions, selectedDate]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg font-medium flex items-center gap-2">
          <Bell className="h-5 w-5 text-primary" />
          <span>Payments Due</span>
        </CardTitle>
        <div className="flex items-center gap-4">
          <Popover open={isCalendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-[200px] justify-start text-left font-normal">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {formatDate(selectedDate)}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => {
                  if (date) {
                    onDateChange(date);
                  }
                  setCalendarOpen(false);
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          <Badge variant="secondary" className="bg-accent text-accent-foreground">{dueTransactions.length}</Badge>
        </div>
      </CardHeader>
      <CardContent className="mt-4">
        <div className="flex justify-between items-center mb-4 p-3 rounded-lg bg-secondary/30">
            <h3 className="font-semibold text-card-foreground">Total Receivable around {formatDate(selectedDate)}</h3>
            <p className="font-bold text-lg text-primary">{formatCurrency(totalDueAmount)}</p>
        </div>
        {dueTransactions.length > 0 ? (
          <ul className="space-y-4">
            {dueTransactions.map((t) => {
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
                      <p className="text-sm text-muted-foreground">Due On: {formatDate(t.dueDate)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg text-primary">{formatCurrency(remainingBalance)}</p>
                  </div>
                </li>
              )
            }).filter(Boolean)}
          </ul>
        ) : (
          <div className="text-center py-10">
            <p className="text-muted-foreground">No payments due on or 3 days before the selected date.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
