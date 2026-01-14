import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { Job } from '../../../../core/models/job.model';

@Component({
  selector: 'app-job-card',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule
  ],
  templateUrl: './job-card.component.html',
  styleUrls: ['./job-card.component.scss']
})
export class JobCardComponent {
  @Input() job!: Job;

  openJobLink(): void {
    window.open(this.job.url, '_blank');
  }

  getSourceIcon(): string {
    const icons: { [key: string]: string } = {
      'Indeed': 'work',
      'LinkedIn': 'business',
      'Glassdoor': 'star',
      'Monster': 'badge',
      'ZipRecruiter': 'folder_special'
    };
    return icons[this.job.source] || 'link';
  }
}
