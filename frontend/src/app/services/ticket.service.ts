import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TicketResponse } from '../models/ticket.model';
import { CreateTicketRequest } from '../models/ticket.model';
import { CreateTicketResponse } from '../models/ticket.model';

@Injectable({
  providedIn: 'root'
})
export class TicketService {

  constructor(private http: HttpClient) { }

  getTickets(): Observable<TicketResponse> {
    return this.http.get<TicketResponse>(
      'https://zubqh3tqz9.execute-api.us-east-1.amazonaws.com/dev/tickets');
  }

  createTicket(ticket: CreateTicketRequest): Observable<CreateTicketResponse> {
    return this.http.post<CreateTicketResponse>(
        'https://zubqh3tqz9.execute-api.us-east-1.amazonaws.com/dev/tickets',
        ticket
    );
  }

}





