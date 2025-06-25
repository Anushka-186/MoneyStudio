
export interface Client {
  id: string;
  name: string;
  phone: string;
  address?: string;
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
  creationDate: Date;
  status: 'pending' | 'paid';
  payments?: Payment[];
  interestType?: 'amount' | 'rate';
  interestRate?: number;
}

export interface TransactionWithClient extends Transaction {
  clientName: string;
}
