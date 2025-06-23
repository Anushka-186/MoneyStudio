export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface Payment {
  id: string;
  amount: number;
  date: Date;
}

export interface Transaction {
  id: string;
  clientId: string;
  principal: number;
  interest: number;
  dueDate: Date;
  status: 'pending' | 'paid';
  payments?: Payment[];
  interestType?: 'amount' | 'rate';
  interestRate?: number;
}

export interface TransactionWithClient extends Transaction {
  clientName: string;
}
