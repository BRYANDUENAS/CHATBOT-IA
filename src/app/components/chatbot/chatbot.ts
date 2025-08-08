import { Component, ElementRef, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';

interface ChatMessage {
  text?: string;
  isUser: boolean;
  timestamp: Date;
  imageUrl?: string;
}

@Component({
  selector: 'app-chatbot',
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './chatbot.html',
  styleUrl: './chatbot.css',
  standalone: true,
})
export class ChatbotComponent {
  @ViewChild('fileInput') fileInput!: ElementRef;
  @ViewChild('chatMessages') chatMessages!: ElementRef;

  isChatOpen = signal(false);
  messages = signal<ChatMessage[]>([]);
  userMessage = '';
  selectedFile: File | null = null;

  constructor(private http: HttpClient) {}

  toggleChat(): void {
    this.isChatOpen.update(value => !value);
  }

  closeChat(): void {
    this.isChatOpen.set(false);
  }

  onFileSelected(event: any): void {
    this.selectedFile = event.target.files[0];
    if (this.selectedFile) {
      this.uploadImage();
    }
  }

  uploadImage(): void {
    if (!this.selectedFile) return;

    // Primero mostramos la imagen localmente
    const reader = new FileReader();
    reader.onload = (e: any) => {
      this.messages.update(current => [...current, {
        isUser: true,
        timestamp: new Date(),
        imageUrl: e.target.result
      }]);
      this.scrollChatToBottom();
    };
    reader.readAsDataURL(this.selectedFile);

    // Luego simulamos el guardado (en un entorno real harías una petición HTTP)
    setTimeout(() => {
      this.messages.update(current => [...current, {
        text: 'He recibido tu imagen. Gracias!',
        isUser: false,
        timestamp: new Date()
      }]);
      this.scrollChatToBottom();
    }, 1000);

    this.selectedFile = null;
    this.fileInput.nativeElement.value = '';
  }

  sendMessage(): void {
    if (this.userMessage.trim()) {
      this.messages.update(current => [...current, {
        text: this.userMessage,
        isUser: true,
        timestamp: new Date()
      }]);
      
      this.userMessage = '';
      this.scrollChatToBottom();

      // Respuesta simulada del bot
      setTimeout(() => {
        this.messages.update(current => [...current, {
          text: 'Gracias por tu mensaje. ¿En qué más puedo ayudarte?',
          isUser: false,
          timestamp: new Date()
        }]);
        this.scrollChatToBottom();
      }, 1000);
    }
  }

  private scrollChatToBottom(): void {
    setTimeout(() => {
      if (this.chatMessages?.nativeElement) {
        this.chatMessages.nativeElement.scrollTop = 
          this.chatMessages.nativeElement.scrollHeight;
      }
    }, 0);
  }
}