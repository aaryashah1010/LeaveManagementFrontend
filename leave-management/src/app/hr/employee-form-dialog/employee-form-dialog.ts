import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-employee-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatIconModule],
  templateUrl: './employee-form-dialog.html',
  styleUrls: ['./employee-form-dialog.scss']
})
export class EmployeeFormDialogComponent implements OnInit {
  employeeForm: FormGroup;
  isEditMode: boolean = false;
  departments = ['Engineering', 'Design', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations', 'Product'];
  
  // Available managers logic can be expanded, keeping it simple as text input for now or fetching from an API.
  // We'll just use a text input for reporting_manager_id (since in this mock we might not have a full dropdown).
  // Actually, wait, the requirements say "Reporting Manager" - I will use a simple text input or number input.
  
  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<EmployeeFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { employee?: any }
  ) {
    this.isEditMode = !!data.employee;

    this.employeeForm = this.fb.group({
      employee_code: [{ value: '', disabled: this.isEditMode }, Validators.required],
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      department: ['', Validators.required],
      designation: ['', Validators.required],
      reporting_manager_id: [null], // Keeping optional or required based on business rule (say, required)
      joining_date: ['', Validators.required],
      status: ['Active']
    });
  }

  ngOnInit(): void {
    // If edit mode, populate the form
    if (this.isEditMode && this.data.employee) {
      this.employeeForm.patchValue({
        employee_code: this.data.employee.employee_code,
        name: this.data.employee.name,
        email: this.data.employee.email,
        department: this.data.employee.department,
        designation: this.data.employee.designation,
        reporting_manager_id: this.data.employee.reporting_manager_id,
        // Ensure date is in YYYY-MM-DD format for the input[type="date"]
        joining_date: this.data.employee.joining_date ? new Date(this.data.employee.joining_date).toISOString().split('T')[0] : '',
        status: this.data.employee.status || 'Active'
      });
    }
  }

  onSubmit(): void {
    if (this.employeeForm.valid) {
      // Get raw value to include disabled fields if needed, though we don't strictly need employee_code on edit.
      const formValue = this.employeeForm.getRawValue();
      this.dialogRef.close(formValue);
    } else {
      this.employeeForm.markAllAsTouched();
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
