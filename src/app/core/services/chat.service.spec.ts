import { TestBed } from '@angular/core/testing';
import { ChatService } from './chat.service';
import { ChatMessage, MessageType } from '../models/chat.model';
import { take } from 'rxjs/operators';

describe('ChatService', () => {
  let service: ChatService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ChatService]
    });
    
    service = TestBed.inject(ChatService);
    
    // Stop the real connection to avoid actual SignalR connections in tests
    service.disconnect();
  });

  afterEach(() => {
    service.disconnect();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('messages$', () => {
    it('should emit messages observable', (done) => {
      service.messages$.pipe(take(1)).subscribe(messages => {
        expect(Array.isArray(messages)).toBe(true);
        done();
      });
    });
  });

  describe('connectionState$', () => {
    it('should emit connection state', (done) => {
      service.connectionState$.pipe(take(1)).subscribe(state => {
        expect(typeof state).toBe('boolean');
        done();
      });
    });
  });

  describe('clearMessages', () => {
    it('should clear all messages', (done) => {
      service.clearMessages();
      
      service.messages$.pipe(take(1)).subscribe(messages => {
        expect(messages.length).toBe(0);
        done();
      });
    });
  });

  describe('disconnect', () => {
    it('should be callable without errors', () => {
      expect(() => service.disconnect()).not.toThrow();
    });
  });

  describe('message generation', () => {
    it('should generate unique message IDs', () => {
      const id1 = (service as any).generateId();
      const id2 = (service as any).generateId();
      
      expect(id1).toBeTruthy();
      expect(id2).toBeTruthy();
      expect(id1).not.toBe(id2);
    });

    it('should generate IDs with correct format', () => {
      const id = (service as any).generateId();
      
      expect(typeof id).toBe('string');
      expect(id.length).toBeGreaterThan(0);
      expect(id).toContain('-');
      
      // Check that it starts with a timestamp-like number
      const parts = id.split('-');
      expect(parts.length).toBe(2);
      expect(Number.isNaN(Number(parts[0]))).toBe(false);
      expect(parts[0].length).toBeGreaterThan(10); // Timestamp should be at least 10 digits
    });
  });
});
