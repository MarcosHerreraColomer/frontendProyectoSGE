import { Component, OnInit } from '@angular/core';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.css']
})
export class UserListComponent implements OnInit {
  users: any[] = [];
  displayedColumns: string[] = ['username', 'email', 'role', 'actions'];

  showNewUserForm = false;
  newUser = {
    username: '',
    password: '',
    email: '',
    role: { name: 'LECTURA' as string }
  };
  registerError = '';

  constructor(
    private userService: UserService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.userService.getAllUsers().subscribe(users => (this.users = users));
  }

  toggleNewUserForm() {
    this.showNewUserForm = !this.showNewUserForm;
    this.registerError = '';
    if (!this.showNewUserForm) {
      this.resetNewUserForm();
    }
  }

  resetNewUserForm() {
    this.newUser = {
      username: '',
      password: '',
      email: '',
      role: { name: 'LECTURA' }
    };
  }

  createUser() {
    this.registerError = '';
    if (!this.newUser.username?.trim()) {
      this.registerError = 'El nombre de usuario es obligatorio.';
      return;
    }
    if (!this.newUser.password?.trim()) {
      this.registerError = 'La contraseña es obligatoria.';
      return;
    }
    this.authService.register(this.newUser).subscribe({
      next: () => {
        this.loadUsers();
        this.showNewUserForm = false;
        this.resetNewUserForm();
      },
      error: (err) => {
        this.registerError = err?.error?.message || 'Error al crear el usuario.';
      }
    });
  }

  deleteUser(id: number) {
    if (confirm('¿Eliminar este usuario?')) {
      this.userService.deleteUser(id).subscribe(() => this.loadUsers());
    }
  }
}
