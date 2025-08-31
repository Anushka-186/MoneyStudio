
"use client";

import { Button } from "@/components/ui/button";
import { Landmark, PlusCircle, Wallet } from "lucide-react";

type PageHeaderProps = {
  onAddClient: () => void;
  onAddPayment: () => void;
};

export function PageHeader({ onAddClient, onAddPayment }: PageHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex flex-col gap-2 border-b bg-background p-4">
      <div className="flex w-full items-center justify-center gap-3">
        <Landmark className="h-8 w-8 text-primary" />
        <div className="text-center">
            <h1 className="text-xl font-bold text-foreground sm:text-2xl">
            Billionaire
            </h1>
            <p className="text-sm text-muted-foreground">Your personal loan tracking assistant.</p>
        </div>
      </div>
      <div className="flex w-full items-center justify-between">
        <Button variant="outline" onClick={onAddClient} size="sm">
          <PlusCircle className="mr-2 h-4 w-4" />
          <span>Add Client</span>
        </Button>
        <Button onClick={onAddPayment} size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90">
          <Wallet className="mr-2 h-4 w-4" />
          <span>Record Payment</span>
        </Button>
      </div>
    </header>
  );
}
