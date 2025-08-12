import { Component, signal, ViewChild, ElementRef, OnInit, HostListener, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ApiService, ChatMessageRequest } from './api.service';

interface Message {
  id: number | string;
  content: string | undefined | null;
  isUser: boolean;
  timestamp: Date;
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly title = signal('Metfone Chat');
  
  @ViewChild('messageInput') messageInput!: ElementRef;
  
  private readonly api = inject(ApiService);

  messages: Message[] = [
   
  ];

  ngOnInit() {
    // Allow normal page scrolling
  }

  // Remove global scroll prevention; scrolling should work normally

  sendMessage(event?: KeyboardEvent | Event) {
    if (event && 'shiftKey' in event && event.shiftKey) {
      return; // Allow new line with Shift+Enter
    }
    
    if (event) {
      event.preventDefault();
    }

    const input = this.messageInput.nativeElement as HTMLTextAreaElement;
    const message = input.value.trim();
    
    if (!message) return;

    // Add user message immediately for optimistic UI
    const userMsg: Message = {
      id: Date.now(),
      content: message,
      isUser: true,
      timestamp: new Date()
    };
    this.messages.push(userMsg);

    // Clear input
    input.value = '';
    this.adjustTextareaHeight({ target: input });

    // Call backend Java
    const payload: ChatMessageRequest = { message };
    this.api.sendMessage(payload).subscribe({
      next: (res) => {
        console.log('Backend response:', res); // Debug log
        // Validate response data - handle OpenAI format
        if (res && res.choices && res.choices.length > 0 && res.choices[0].message) {
          const choice = res.choices[0];
          const message = choice.message;
          
          this.messages.push({
            id: res.id || Date.now(),
            content: message.content,
            isUser: message.role === 'user', // true if user, false if assistant/system
            timestamp: res.created ? new Date(res.created * 1000) : new Date() // Convert Unix timestamp to Date
          });
        } else {
          console.warn('Invalid response from backend:', res); // Debug log
          // Handle invalid response
          this.messages.push({
            id: Date.now() + 1,
            content: 'Xin lỗi, server trả về dữ liệu không hợp lệ.',
            isUser: false,
            timestamp: new Date()
          });
        }
      },
      error: (err) => {
        console.error('API error:', err); // Debug log
        this.messages.push({
          id: Date.now() + 1,
          content: 'Xin lỗi, có lỗi khi kết nối server. Vui lòng thử lại.',
          isUser: false,
          timestamp: new Date()
        });
      }
    });
  }

  adjustTextareaHeight(event: any) {
    const textarea = event.target as HTMLTextAreaElement;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 200) + 'px';
  }

  formatMessage(content: string | undefined | null): string {
    if (!content) return '';
    return content.replace(/\n/g, '<br>');
  }
}
