export interface Contact {
  id: string;
  name: string;
  relation: string;
  phone: string;
  email: string;
  isPrimary: boolean;
}

export interface EmergencyNumber {
  country: string;
  police: string;
  ambulance: string;
  fire: string;
  general?: string;
  iso: string;
}

export interface ChecklistItem {
  id: string;
  task: string;
  category: 'prep' | 'document' | 'transit' | 'arrival';
  completed: boolean;
}

export interface SafetyTip {
  id: string;
  category: 'scam' | 'disaster' | 'medical' | 'security' | 'general';
  title: string;
  description: string;
  steps: string[];
}

export interface SOSLog {
  id: string;
  timestamp: string;
  location: {
    lat: number;
    lng: number;
    accuracy?: number;
    address?: string;
  };
  distressMessage: string;
  status: 'sent' | 'received' | 'notified';
}
