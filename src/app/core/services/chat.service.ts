import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { BehaviorSubject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ChatMessage, MessageType } from '../models/chat.model';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private hubConnection!: signalR.HubConnection;
  private messagesSubject = new BehaviorSubject<ChatMessage[]>([]);
  private connectionStateSubject = new BehaviorSubject<boolean>(false);

  public messages$ = this.messagesSubject.asObservable();
  public connectionState$ = this.connectionStateSubject.asObservable();

  constructor() {
    this.initializeConnection();
  }

  private initializeConnection(): void {
    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(environment.chatHubUrl)
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Information)
      .build();

    this.hubConnection.on('ReceiveMessage', (message: ChatMessage) => {
      this.addMessage(message);
    });

    this.hubConnection.on('ReceiveStreamingChunk', (chunk: string, messageId: string) => {
      this.appendToMessage(messageId, chunk);
    });

    this.hubConnection.on('JobResults', (jobs: any[]) => {
      this.addJobResultsMessage(jobs);
    });

    this.hubConnection.on('StreamComplete', (messageId: string) => {
      console.log('Stream complete for message:', messageId);
    });

    this.hubConnection.onreconnecting(() => {
      this.connectionStateSubject.next(false);
      console.log('SignalR reconnecting...');
    });

    this.hubConnection.onreconnected(() => {
      this.connectionStateSubject.next(true);
      console.log('SignalR reconnected');
    });

    this.hubConnection.onclose((error) => {
      this.connectionStateSubject.next(false);
      console.error('SignalR connection closed:', error);
      setTimeout(() => this.startConnection(), 5000);
    });

    this.startConnection();
  }

  private async startConnection(): Promise<void> {
    try {
      await this.hubConnection.start();
      this.connectionStateSubject.next(true);
      console.log('SignalR Connected successfully');
    } catch (err) {
      console.error('Error connecting to SignalR:', err);
      this.connectionStateSubject.next(false);
      setTimeout(() => this.startConnection(), 5000);
    }
  }

  async sendMessage(text: string): Promise<void> {
    // Wait for connection if not connected
    if (this.hubConnection.state !== signalR.HubConnectionState.Connected) {
      console.warn('SignalR not connected. Current state:', this.hubConnection.state);
      
      // If disconnected, try to reconnect
      if (this.hubConnection.state === signalR.HubConnectionState.Disconnected) {
        try {
          await this.hubConnection.start();
          this.connectionStateSubject.next(true);
          console.log('SignalR reconnected successfully');
        } catch (err) {
          console.error('Failed to reconnect:', err);
          this.addErrorMessage('Cannot connect to server. Please refresh the page and try again.');
          return;
        }
      } else {
        // Connection is in progress, wait a bit
        this.addErrorMessage('Connecting to server, please wait a moment...');
        return;
      }
    }

    const message: ChatMessage = {
      id: this.generateId(),
      text,
      type: MessageType.User,
      timestamp: new Date()
    };

    this.addMessage(message);

    try {
      console.log('Sending message via SignalR:', text);
      await this.hubConnection.invoke('SendMessage', text);
      console.log('Message sent successfully');
    } catch (err) {
      console.error('Error sending message:', err);
      this.addErrorMessage('Failed to send message. Please try again.');
    }
  }

  private addMessage(message: ChatMessage): void {
    const currentMessages = this.messagesSubject.value;
    this.messagesSubject.next([...currentMessages, message]);
  }

  private appendToMessage(messageId: string, chunk: string): void {
    const messages = this.messagesSubject.value;
    const messageIndex = messages.findIndex(m => m.id === messageId);
    
    if (messageIndex !== -1) {
      messages[messageIndex].text += chunk;
      this.messagesSubject.next([...messages]);
    } else {
      // Create new streaming message
      const newMessage: ChatMessage = {
        id: messageId,
        text: chunk,
        type: MessageType.Assistant,
        timestamp: new Date()
      };
      this.addMessage(newMessage);
    }
  }

  private addJobResultsMessage(jobs: any[]): void {
    console.log('Received jobs from backend:', jobs);
    console.log('First job URL:', jobs[0]?.url);
    const message: ChatMessage = {
      id: this.generateId(),
      text: `Found ${jobs.length} matching positions`,
      type: MessageType.Assistant,
      timestamp: new Date(),
      jobs
    };
    this.addMessage(message);
  }

  private addErrorMessage(text: string): void {
    const message: ChatMessage = {
      id: this.generateId(),
      text,
      type: MessageType.Error,
      timestamp: new Date()
    };
    this.addMessage(message);
  }

  clearMessages(): void {
    this.messagesSubject.next([]);
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  disconnect(): void {
    if (this.hubConnection) {
      this.hubConnection.stop();
    }
  }
}
