
export interface Calculation {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
  type: 'manual' | 'ai';
  explanation?: string;
}

export interface AIResponse {
  result: string;
  explanation: string;
}
