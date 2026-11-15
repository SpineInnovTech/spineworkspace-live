export interface BusinessObject {
  id: string;
  type?: string;
  name?: string;
  fields?: Array<{
    id: string;
    label: string;
    value: any;
    fieldType?: string;
  }>;
  data?: Record<string, any>;
  createdAt?: string;
  updatedAt?: string;
}
