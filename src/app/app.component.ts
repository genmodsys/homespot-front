import { Component, isDevMode, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  title = 'homespot';

  constructor() {
    if(environment.production) {
    }
  }
  ngOnInit(): void {
     if (isDevMode()) {
      console.log('DevMode');
    } else {
      console.log('Production!');
    }
  }


  
}
