import { Component, EventEmitter, Output, OnInit, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common'; // Removed formatDate, we don't need it anymore!
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { LeavePolicyService, LeavePolicy } from '../../services/leave-policy';

@Component({
  selector: 'app-leave-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule
  ],
  templateUrl: './leave-form-dialog.html',
  styleUrls: ['./leave-form-dialog.scss']
})
export class LeaveFormDialogComponent implements OnInit {

  @Output() cancel = new EventEmitter<void>();
  @Output() submitForm = new EventEmitter<any>();

  leaveForm: FormGroup;
  leavePolicies: LeavePolicy[] = [];
  isLoadingPolicies: boolean = true;
  selectedFile: File | null = null;

  @ViewChild('fileUpload') fileUpload!: ElementRef;

  constructor(
    private fb: FormBuilder,
    private leavePolicyService: LeavePolicyService,
    private cdr: ChangeDetectorRef
  ) {
    this.leaveForm = this.fb.group({
      leaveType: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      halfDay: [false],
      reason: ['', Validators.required],
      emergencyContact: ['']
    });
  }

  ngOnInit() {
    this.leavePolicyService.getLeavePolicies().subscribe({
      next: (response: any) => {
        this.leavePolicies = response.data || response;
        console.log('Loaded Policies:', this.leavePolicies);
        this.isLoadingPolicies = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Failed to load leave policies', err);
        this.isLoadingPolicies = false;
        this.cdr.markForCheck();
      }
    });
  }

  onFileSelected(event: any) {
    if (event.target.files.length > 0) {
      this.selectedFile = event.target.files[0];
    }
  }

  removeFile() {
    this.selectedFile = null;
    if (this.fileUpload) {
      this.fileUpload.nativeElement.value = '';
    }
  }

  get isDocumentMandatory(): boolean {
    const selectedType = this.leaveForm.get('leaveType')?.value;
    if (!selectedType) return false;
    const policy = this.leavePolicies.find(p => p.type === selectedType);
    return policy ? !!policy.requiresDocument : false;
  }

  get isFormInvalid(): boolean {
    if (this.leaveForm.invalid) return true;
    if (this.isDocumentMandatory && !this.selectedFile) return true;
    return false;
  }

  // 1. ADD THIS TIMEZONE-IMMUNE HELPER FUNCTION
  private toSafeISODate(dateValue: any): string {
    if (!dateValue) return '';

    // Force the value into a JS Date object
    const d = new Date(dateValue);

    // Manually extract exactly what the user sees on their screen
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');

    // Stitch it together manually: "YYYY-MM-DD"
    return `${year}-${month}-${day}`;
  }

  onSubmit() {
    if (this.leaveForm.valid) {
      const formValues = this.leaveForm.value;

      const safeStartDate = this.toSafeISODate(formValues.startDate);
      const safeEndDate = this.toSafeISODate(formValues.endDate);

      const formData = new FormData();
      Object.keys(formValues).forEach(key => {
        if (key !== 'startDate' && key !== 'endDate') {
          formData.append(key, formValues[key]);
        }
      });
      formData.append('startDate', safeStartDate);
      formData.append('endDate', safeEndDate);

      if (this.selectedFile) {
        formData.append('document', this.selectedFile);
      }

      // Also attach a raw copy so parent components can read the original values easily
      const rawPayload = {
        ...formValues,
        startDate: safeStartDate,
        endDate: safeEndDate
      };

      this.submitForm.emit({ formData, rawPayload });
    }
  }

  onCancel() {
    this.cancel.emit();
  }
}