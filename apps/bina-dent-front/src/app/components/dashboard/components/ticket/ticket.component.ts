import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatAccordion, MatExpansionModule } from '@angular/material/expansion';
import { ActivatedRoute } from '@angular/router';
import { Order } from '@bina-dent-workspace';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';
interface Ticket extends Order {
  ticket: string;
}
@Component({
  selector: 'app-ticket',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatExpansionModule, MatAccordion],
  templateUrl: './ticket.component.html',
  styleUrl: './ticket.component.scss',
})
export class TicketComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private httpService = inject(HttpService);
  public order = signal<Ticket | null>(null);
  ngOnInit(): void {
    console.log(this.route.snapshot.params);
    this.httpService
      .post<null, Order>(
        httpRoutes.ORDERS + '/order/' + this.route.snapshot.params['id']
      )
      .subscribe((res: Order) => {
        this.order.set({ ...res, ticket: '#' + res.order });
        console.log({ order: this.order });
      });
  }
}
