import { Timestamp } from 'firebase/firestore';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  condition: 'New' | 'Used';
  imageUrl: string;
  stock: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ServiceRequest {
  id: string;
  customerName: string;
  phoneNumber: string;
  deviceType: string;
  issue: string;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Cancelled';
  createdAt?: Timestamp;
}
