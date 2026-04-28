import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from './sidebar/sidebar.component';
import { Toolbar } from './toolbar/toolbar';
import { LayoutService } from './layout.service';


@Component({
    selector: 'app-layout',
    imports: [RouterOutlet, SidebarComponent],
    templateUrl: './layout.component.html'
})
export class LayoutComponent {
  layoutService = inject(LayoutService);
}
