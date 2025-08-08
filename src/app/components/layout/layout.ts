import { Component } from '@angular/core';
import { NavBar } from "../nav-bar/nav-bar";
import { Footer } from "../footer/footer";
import { ChatbotComponent } from "../chatbot/chatbot";

@Component({
  selector: 'app-layout',
  imports: [NavBar, Footer,ChatbotComponent],
  templateUrl: './layout.html',
  styleUrl: './layout.css'
})
export class Layout {

}
