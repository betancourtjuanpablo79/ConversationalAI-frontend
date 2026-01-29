import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChatComponent } from './chat.component';
import { ChatService } from '../../../core/services/chat.service';
import { ChatMessage, MessageType } from '../../../core/models/chat.model';
import { BehaviorSubject } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('ChatComponent', () => {
  let component: ChatComponent;
  let fixture: ComponentFixture<ChatComponent>;
  let mockChatService: jasmine.SpyObj<ChatService>;
  let messagesSubject: BehaviorSubject<ChatMessage[]>;
  let connectionStateSubject: BehaviorSubject<boolean>;

  const mockMessages: ChatMessage[] = [
    {
      id: '1',
      text: 'Hello!',
      type: MessageType.User,
      timestamp: new Date('2024-01-01T10:00:00')
    },
    {
      id: '2',
      text: 'Hi! How can I help you find a job?',
      type: MessageType.Assistant,
      timestamp: new Date('2024-01-01T10:00:05')
    }
  ];

  beforeEach(async () => {
    messagesSubject = new BehaviorSubject<ChatMessage[]>([]);
    connectionStateSubject = new BehaviorSubject<boolean>(true);

    mockChatService = jasmine.createSpyObj('ChatService', [
      'sendMessage',
      'clearMessages',
      'disconnect'
    ]);
    mockChatService.sendMessage.and.returnValue(Promise.resolve());

    // Create observables as properties
    Object.defineProperty(mockChatService, 'messages$', {
      get: () => messagesSubject.asObservable()
    });
    Object.defineProperty(mockChatService, 'connectionState$', {
      get: () => connectionStateSubject.asObservable()
    });

    await TestBed.configureTestingModule({
      imports: [
        ChatComponent,
        CommonModule,
        FormsModule,
        MatCardModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule,
        NoopAnimationsModule
      ],
      providers: [
        { provide: ChatService, useValue: mockChatService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ChatComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with empty messages', () => {
    expect(component.messages).toEqual([]);
  });

  it('should subscribe to messages on init', () => {
    messagesSubject.next(mockMessages);
    expect(component.messages).toEqual(mockMessages);
  });

  it('should subscribe to connection state on init', () => {
    connectionStateSubject.next(true);
    expect(component.isConnected).toBe(true);

    connectionStateSubject.next(false);
    expect(component.isConnected).toBe(false);
  });

  describe('sendMessage', () => {
    it('should send message when input is valid and connected', async () => {
      component.userInput = 'Find me a job';
      component.isConnected = true;

      await component.sendMessage();

      expect(mockChatService.sendMessage).toHaveBeenCalledWith('Find me a job');
      expect(component.userInput).toBe('');
    });

    it('should not send message when input is empty', async () => {
      component.userInput = '';
      component.isConnected = true;

      await component.sendMessage();

      expect(mockChatService.sendMessage).not.toHaveBeenCalled();
    });

    it('should not send message when input is only whitespace', async () => {
      component.userInput = '   ';
      component.isConnected = true;

      await component.sendMessage();

      expect(mockChatService.sendMessage).not.toHaveBeenCalled();
    });

    it('should not send message when not connected', async () => {
      component.userInput = 'Find me a job';
      component.isConnected = false;

      await component.sendMessage();

      expect(mockChatService.sendMessage).not.toHaveBeenCalled();
    });

    it('should clear input after sending', async () => {
      component.userInput = 'Test message';
      component.isConnected = true;

      await component.sendMessage();

      expect(component.userInput).toBe('');
    });

    it('should set isSending flag during send', async () => {
      component.userInput = 'Test message';
      component.isConnected = true;

      const sendPromise = component.sendMessage();
      expect(component.isSending).toBe(true);

      await sendPromise;
      expect(component.isSending).toBe(false);
    });

    it('should reset isSending flag even if send fails', async () => {
      mockChatService.sendMessage.and.returnValue(Promise.reject('Error'));
      component.userInput = 'Test message';
      component.isConnected = true;

      try {
        await component.sendMessage();
      } catch (e) {
        // Expected
      }

      expect(component.isSending).toBe(false);
    });
  });

  describe('handleKeyPress', () => {
    it('should send message on Enter key', async () => {
      component.userInput = 'Test message';
      component.isConnected = true;
      spyOn(component, 'sendMessage');

      const event = new KeyboardEvent('keypress', { key: 'Enter', shiftKey: false });
      spyOn(event, 'preventDefault');

      component.handleKeyPress(event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(component.sendMessage).toHaveBeenCalled();
    });

    it('should not send message on Shift+Enter', () => {
      component.userInput = 'Test message';
      component.isConnected = true;
      spyOn(component, 'sendMessage');

      const event = new KeyboardEvent('keypress', { key: 'Enter', shiftKey: true });
      spyOn(event, 'preventDefault');

      component.handleKeyPress(event);

      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(component.sendMessage).not.toHaveBeenCalled();
    });

    it('should not send message on other keys', () => {
      component.userInput = 'Test message';
      component.isConnected = true;
      spyOn(component, 'sendMessage');

      const event = new KeyboardEvent('keypress', { key: 'a' });

      component.handleKeyPress(event);

      expect(component.sendMessage).not.toHaveBeenCalled();
    });
  });

  describe('clearChat', () => {
    it('should call chatService.clearMessages', () => {
      component.clearChat();

      expect(mockChatService.clearMessages).toHaveBeenCalled();
    });
  });

  describe('MessageType', () => {
    it('should have MessageType enum available in component', () => {
      expect(component.MessageType).toBe(MessageType);
      expect(component.MessageType.User).toBe('user');
      expect(component.MessageType.Assistant).toBe('assistant');
      expect(component.MessageType.System).toBe('system');
      expect(component.MessageType.Error).toBe('error');
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe on destroy', () => {
      const destroySpy = spyOn(component['destroy$'], 'next');
      const completespy = spyOn(component['destroy$'], 'complete');

      component.ngOnDestroy();

      expect(destroySpy).toHaveBeenCalled();
      expect(completespy).toHaveBeenCalled();
    });
  });

  describe('message display', () => {
    it('should display messages from service', () => {
      messagesSubject.next(mockMessages);
      fixture.detectChanges();

      expect(component.messages.length).toBe(2);
      expect(component.messages[0].text).toBe('Hello!');
      expect(component.messages[1].text).toBe('Hi! How can I help you find a job?');
    });

    it('should update messages when new messages arrive', () => {
      messagesSubject.next([mockMessages[0]]);
      expect(component.messages.length).toBe(1);

      messagesSubject.next(mockMessages);
      expect(component.messages.length).toBe(2);
    });
  });

  describe('connection state', () => {
    it('should track connection state changes', () => {
      connectionStateSubject.next(true);
      expect(component.isConnected).toBe(true);

      connectionStateSubject.next(false);
      expect(component.isConnected).toBe(false);

      connectionStateSubject.next(true);
      expect(component.isConnected).toBe(true);
    });
  });
});
