import type { Timestamp } from "firebase/firestore";

export interface Client {
  id: string;
  name: string;
  phone: string;
  address?: string;
}

export interface Payment {
  id: string;
  amount: number;
  date: Date | Timestamp;
}

export interface Transaction {
  id:string;
  clientId: string;
  principal: number;
  interest: number;
  dueDate: Date | Timestamp;
  creationDate: Date | Timestamp;
  status: 'pending' | 'paid';
  payments?: Payment[];
  interestType?: 'amount' | 'rate';
  interestRate?: number;
}

export interface TransactionWithClient extends Transaction {
  clientName: string;
}

// Add Firestore-specific types
export type ClientFromFirestore = Omit<Client, 'id'>;
export type TransactionFromFirestore = Omit<Transaction, 'id'>;
