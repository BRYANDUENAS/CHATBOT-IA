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

  const formData = new FormData();
  formData.append("file", this.selectedFile);

  this.http.post<{ text: string }>("http://localhost:3000/image", formData)
    .subscribe({
      next: (resp) => {
        this.messages.update(current => [...current, {
          text: resp.text,
          isUser: false,
          timestamp: new Date()
        }]);
      },
      error: (err) => {
        console.error("Error al enviar imagen:", err);
      }
    });

  // Mostrar imagen del usuario en el chat
  const reader = new FileReader();
  reader.onload = (e: any) => {
    this.messages.update(current => [...current, {
      isUser: true,
      timestamp: new Date(),
      imageUrl: e.target.result
    }]);
  };
  reader.readAsDataURL(this.selectedFile);

  this.selectedFile = null;
  this.fileInput.nativeElement.value = '';
}

sendMessage(): void {
  if (!this.userMessage.trim()) return;

  const userMsg = this.userMessage;
  this.messages.update(curr => [...curr, { text: userMsg, isUser: true, timestamp: new Date() }]);
  this.userMessage = "";

  const eventSource = new EventSource(`http://localhost:3000/chat-stream?message=${encodeURIComponent(userMsg)}`);

  let botMsgIndex = this.messages().length;
  this.messages.update(curr => [...curr, { text: "", isUser: false, timestamp: new Date() }]);

  eventSource.onmessage = (event) => {
    if (event.data === "[DONE]") {
      eventSource.close();
    } else {
      this.messages.update(curr => {
        const updated = [...curr];
        updated[botMsgIndex].text += event.data;
        return updated;
      });
    }
  };

  eventSource.onerror = (err) => {
    console.error("Error en SSE:", err);
    eventSource.close();
  };
}


generateImage(): void {
  if (!this.userMessage.trim()) return;

  // Agregar prompt del usuario
  this.messages.update(current => [...current, {
    text: this.userMessage,
    isUser: true,
    timestamp: new Date()
  }]);

  const prompt = this.userMessage;
  this.userMessage = "";

  // Llamada solo para generar imagen
  this.http.post<{ imageUrl: string }>("http://localhost:3000/generate-image", { prompt })
    .subscribe({
      next: (resp) => {
        if (resp.imageUrl) {
          this.messages.update(current => [...current, {
            imageUrl: resp.imageUrl,
            isUser: false,
            timestamp: new Date()
          }]);
        }
      },
      error: (err) => {
        console.error("Error al generar imagen:", err);
      }
    });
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