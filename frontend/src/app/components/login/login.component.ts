import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {provideNativeDateAdapter} from '@angular/material/core';
import { AuthService } from '../../auth.service';


interface previousRequest {
  value: string;
  viewValue: string;
}


@Component({
  selector: 'app-login',
  providers: [provideNativeDateAdapter()],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
  standalone: false
})

export class LoginComponent {
  email: string = ''; 
  password: string = ''; 
  errorMessage: string = ''; 

  constructor(private authService: AuthService, private router: Router) { }

  login() {
  this.errorMessage = '';

  if (!this.email.trim() || !this.password.trim()) {
    this.errorMessage = 'Please enter your email and password.';
    return;
  }

  this.authService.login(this.email, this.password).subscribe({
    next: (success) => {

      console.log('Component received;', success);

      if (success) {
        this.router.navigate(['/home']);
      } else {
        this.errorMessage = 'Login failed.';
      }
    },
    error: (error) => {
      if (error.status === 401) {
        this.errorMessage = 'Invalid email or password.';
      } else {
        this.errorMessage = 'Unable to log in. Please try again.';
      }
    }
  });
}
}






