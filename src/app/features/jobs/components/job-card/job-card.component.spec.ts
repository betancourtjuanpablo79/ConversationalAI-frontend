import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JobCardComponent } from './job-card.component';
import { Job, JobSource, EmploymentType, ExperienceLevel } from '../../../../core/models/job.model';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { DebugElement } from '@angular/core';
import { By } from '@angular/platform-browser';

describe('JobCardComponent', () => {
  let component: JobCardComponent;
  let fixture: ComponentFixture<JobCardComponent>;
  let compiled: DebugElement;

  const mockJob: Job = {
    id: '1',
    title: 'Senior Software Engineer',
    company: 'Tech Corp',
    location: 'San Francisco, CA',
    salaryRange: '$120,000 - $180,000',
    description: 'We are looking for an experienced software engineer',
    requirements: ['JavaScript', 'TypeScript', 'Angular', 'Node.js'],
    benefits: ['Health Insurance', '401k', 'Remote Work'],
    url: 'https://example.com/job/1',
    source: JobSource.LinkedIn,
    postedDate: new Date('2024-01-15'),
    employmentType: EmploymentType.FullTime,
    experienceLevel: ExperienceLevel.SeniorLevel,
    remote: true
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        JobCardComponent,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatChipsModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(JobCardComponent);
    component = fixture.componentInstance;
    compiled = fixture.debugElement;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display job information when job is provided', () => {
    component.job = mockJob;
    fixture.detectChanges();

    expect(component.job.title).toBe('Senior Software Engineer');
    expect(component.job.company).toBe('Tech Corp');
    expect(component.job.location).toBe('San Francisco, CA');
  });

  it('should have job input property', () => {
    component.job = mockJob;
    expect(component.job).toEqual(mockJob);
  });

  describe('openJobLink', () => {
    it('should open job URL in new tab', () => {
      component.job = mockJob;
      spyOn(window, 'open');

      component.openJobLink();

      expect(window.open).toHaveBeenCalledWith(mockJob.url, '_blank');
    });

    it('should use correct URL from job object', () => {
      const customJob = { ...mockJob, url: 'https://custom-url.com/job' };
      component.job = customJob;
      spyOn(window, 'open');

      component.openJobLink();

      expect(window.open).toHaveBeenCalledWith('https://custom-url.com/job', '_blank');
    });
  });

  describe('getSourceIcon', () => {
    it('should return correct icon for Indeed', () => {
      component.job = { ...mockJob, source: JobSource.Indeed };
      expect(component.getSourceIcon()).toBe('work');
    });

    it('should return correct icon for LinkedIn', () => {
      component.job = { ...mockJob, source: JobSource.LinkedIn };
      expect(component.getSourceIcon()).toBe('business');
    });

    it('should return correct icon for Glassdoor', () => {
      component.job = { ...mockJob, source: JobSource.Glassdoor };
      expect(component.getSourceIcon()).toBe('star');
    });

    it('should return correct icon for Monster', () => {
      component.job = { ...mockJob, source: JobSource.Monster };
      expect(component.getSourceIcon()).toBe('badge');
    });

    it('should return correct icon for ZipRecruiter', () => {
      component.job = { ...mockJob, source: JobSource.ZipRecruiter };
      expect(component.getSourceIcon()).toBe('folder_special');
    });

    it('should return default icon for unknown source', () => {
      component.job = { ...mockJob, source: 'UnknownSource' as JobSource };
      expect(component.getSourceIcon()).toBe('link');
    });
  });

  describe('job property validation', () => {
    it('should handle job with all optional properties', () => {
      component.job = mockJob;
      fixture.detectChanges();

      expect(component.job.salaryRange).toBe('$120,000 - $180,000');
      expect(component.job.benefits).toEqual(['Health Insurance', '401k', 'Remote Work']);
      expect(component.job.expirationDate).toBeUndefined();
    });

    it('should handle job without optional properties', () => {
      const minimalJob: Job = {
        id: '2',
        title: 'Developer',
        company: 'StartUp Inc',
        location: 'Remote',
        description: 'Great opportunity',
        requirements: ['JavaScript'],
        url: 'https://example.com/job/2',
        source: JobSource.Indeed,
        postedDate: new Date(),
        employmentType: EmploymentType.FullTime,
        experienceLevel: ExperienceLevel.EntryLevel,
        remote: true
      };

      component.job = minimalJob;
      fixture.detectChanges();

      expect(component.job.salaryRange).toBeUndefined();
      expect(component.job.benefits).toBeUndefined();
    });

    it('should handle different employment types', () => {
      const contractJob = { ...mockJob, employmentType: EmploymentType.Contract };
      component.job = contractJob;
      fixture.detectChanges();

      expect(component.job.employmentType).toBe(EmploymentType.Contract);
    });

    it('should handle different experience levels', () => {
      const entryJob = { ...mockJob, experienceLevel: ExperienceLevel.EntryLevel };
      component.job = entryJob;
      fixture.detectChanges();

      expect(component.job.experienceLevel).toBe(ExperienceLevel.EntryLevel);
    });

    it('should handle remote and non-remote jobs', () => {
      const nonRemoteJob = { ...mockJob, remote: false };
      component.job = nonRemoteJob;
      fixture.detectChanges();

      expect(component.job.remote).toBe(false);
    });
  });
});
