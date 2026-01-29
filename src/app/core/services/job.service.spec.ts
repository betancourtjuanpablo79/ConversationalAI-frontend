import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { JobService } from './job.service';
import { 
  Job, 
  JobSearchRequest, 
  JobSearchResponse, 
  JobSource, 
  EmploymentType, 
  ExperienceLevel 
} from '../models/job.model';
import { environment } from '../../../environments/environment';

describe('JobService', () => {
  let service: JobService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiUrl}/jobs`;

  const mockJob: Job = {
    id: '1',
    title: 'Software Engineer',
    company: 'Tech Corp',
    location: 'San Francisco, CA',
    salaryRange: '$100,000 - $150,000',
    description: 'We are looking for a software engineer',
    requirements: ['JavaScript', 'TypeScript', 'Angular'],
    benefits: ['Health Insurance', '401k'],
    url: 'https://example.com/job/1',
    source: JobSource.Indeed,
    postedDate: new Date('2024-01-01'),
    employmentType: EmploymentType.FullTime,
    experienceLevel: ExperienceLevel.MidLevel,
    remote: true
  };

  const mockSearchResponse: JobSearchResponse = {
    jobs: [mockJob],
    totalCount: 1,
    pageNumber: 1,
    pageSize: 10,
    hasMore: false
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [JobService]
    });
    service = TestBed.inject(JobService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('searchJobs', () => {
    it('should search for jobs and return results', () => {
      const searchRequest: JobSearchRequest = {
        query: 'software engineer',
        location: 'San Francisco',
        pageSize: 10,
        pageNumber: 1
      };

      service.searchJobs(searchRequest).subscribe(response => {
        expect(response).toEqual(mockSearchResponse);
        expect(response.jobs.length).toBe(1);
        expect(response.jobs[0].title).toBe('Software Engineer');
      });

      const req = httpMock.expectOne(`${apiUrl}/search`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(searchRequest);
      req.flush(mockSearchResponse);
    });

    it('should handle search with filters', () => {
      const searchRequest: JobSearchRequest = {
        query: 'developer',
        location: 'Remote',
        sources: [JobSource.LinkedIn, JobSource.Indeed],
        employmentType: [EmploymentType.FullTime],
        experienceLevel: [ExperienceLevel.SeniorLevel],
        remote: true,
        salaryMin: 100000
      };

      service.searchJobs(searchRequest).subscribe(response => {
        expect(response).toEqual(mockSearchResponse);
      });

      const req = httpMock.expectOne(`${apiUrl}/search`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(searchRequest);
      req.flush(mockSearchResponse);
    });
  });

  describe('getJobById', () => {
    it('should get a job by id', () => {
      const jobId = '1';

      service.getJobById(jobId).subscribe(job => {
        expect(job).toEqual(mockJob);
        expect(job.id).toBe('1');
      });

      const req = httpMock.expectOne(`${apiUrl}/${jobId}`);
      expect(req.request.method).toBe('GET');
      req.flush(mockJob);
    });
  });

  describe('getJobDetails', () => {
    it('should get job details by url', () => {
      const jobUrl = 'https://example.com/job/1';

      service.getJobDetails(jobUrl).subscribe(job => {
        expect(job).toEqual(mockJob);
      });

      const req = httpMock.expectOne(
        request => request.url === `${apiUrl}/details` && request.params.get('url') === jobUrl
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockJob);
    });
  });

  describe('saveJob', () => {
    it('should save a job', () => {
      const jobId = '1';

      service.saveJob(jobId).subscribe(response => {
        expect(response).toBeNull();
      });

      const req = httpMock.expectOne(`${apiUrl}/${jobId}/save`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({});
      req.flush(null);
    });
  });

  describe('getSavedJobs', () => {
    it('should get all saved jobs', () => {
      const savedJobs = [mockJob];

      service.getSavedJobs().subscribe(jobs => {
        expect(jobs).toEqual(savedJobs);
        expect(jobs.length).toBe(1);
      });

      const req = httpMock.expectOne(`${apiUrl}/saved`);
      expect(req.request.method).toBe('GET');
      req.flush(savedJobs);
    });

    it('should handle empty saved jobs list', () => {
      service.getSavedJobs().subscribe(jobs => {
        expect(jobs).toEqual([]);
        expect(jobs.length).toBe(0);
      });

      const req = httpMock.expectOne(`${apiUrl}/saved`);
      expect(req.request.method).toBe('GET');
      req.flush([]);
    });
  });
});
