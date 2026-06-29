// ===== Enveloppe standard renvoyee par le backend =====
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

// ===== Enums (alignes sur le backend) =====
export type TransactionType = 'DEPOSIT' | 'WITHDRAW' | 'TRANSFER' | 'PAYMENT';
export type TransactionStatus = 'SUCCESS' | 'FAILED' | 'PENDING';
export type FactureStatus = 'PENDING' | 'PAID';

// ===== Modeles =====
export interface Wallet {
  id: number;
  phoneNumber: string;
  email: string;
  code: string;
  balance: number;
  currency: string;
  createdAt: string;
}

export interface Balance {
  phoneNumber: string;
  balance: number;
  currency: string;
}

export interface Transaction {
  transactionId: string;
  type: TransactionType;
  amount: number;
  fees: number;
  date: string;
  status: TransactionStatus;
  description?: string;
  senderPhone?: string;
  receiverPhone?: string;
}

export interface Facture {
  id: number;
  reference: string;
  walletCode: string;
  serviceName: string;
  amount: number;
  month: number;
  year: number;
  status: FactureStatus;
}

// ===== DTO de requete =====
export interface WalletRequest {
  phoneNumber: string;
  email: string;
  initialBalance?: number;
  code?: string;
  currency?: string;
}
export interface DepositRequest { amount: number; paymentMethod?: string; }
export interface WithdrawRequest { phoneNumber: string; amount: number; }
export interface TransferRequest { senderPhone: string; receiverPhone: string; amount: number; }
export interface PaymentRequest { phoneNumber: string; serviceName: string; amount: number; }
export interface PayFactureRequest { phoneNumber: string; serviceName?: string; factureReferences: string[]; }
