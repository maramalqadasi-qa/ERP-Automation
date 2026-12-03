import { APIRequestContext } from '@playwright/test';
import { ApiAuth } from './apiAuth';

export class CustomersClient {
  constructor(private request: APIRequestContext, private auth: ApiAuth) {}

  create(data: Record<string, string>) {
    return this.request.post('/api/v1.0/customers/add', { params: this.auth, form: data });
  }

  get(id: string) {
    return this.request.get(`/api/v1.0/customers/${id}`, { params: this.auth });
  }

  update(id: string, data: Record<string, string>) {
    return this.request.post(`/api/v1.0/customers/update/${id}`, { params: this.auth, form: data });
  }
}