import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { HealthResponse, SearchResponse } from './models/search.models';
import { SearchService } from './services/search.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  query = '';
  mode: 'quick' | 'deep' = 'quick';
  domainText = '';
  country = '';
  city = '';
  timezone = '';
  loading = false;
  error = '';
  health?: HealthResponse;
  result?: SearchResponse;
  recentQueries: string[] = [
    'Best Angular state management patterns in 2026',
    'Latest OpenAI web search API examples',
    'Compare Angular signals and RxJS for enterprise apps'
  ];

  constructor(private readonly searchService: SearchService) {}

  ngOnInit(): void {
    this.searchService.health().subscribe({
      next: (health) => this.health = health,
      error: () => this.error = 'Backend is not running. Start the backend on port 3000.'
    });
  }

  runSearch(query = this.query): void {
    const trimmed = query.trim();
    if (trimmed.length < 3 || this.loading) {
      return;
    }

    this.query = trimmed;
    this.error = '';
    this.loading = true;

    this.searchService.search({
      query: trimmed,
      mode: this.mode,
      allowedDomains: this.domainText.split(',').map((domain) => domain.trim()).filter(Boolean),
      location: {
        country: this.country.trim() || undefined,
        city: this.city.trim() || undefined,
        timezone: this.timezone.trim() || undefined
      }
    })
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: (result) => {
          this.result = result;
          this.recentQueries = [trimmed, ...this.recentQueries.filter((item) => item !== trimmed)].slice(0, 5);
        },
        error: (response) => {
          this.error = response.error?.error || response.message || 'Search failed.';
        }
      });
  }

  host(url: string): string {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return url;
    }
  }

  paragraphs(answer: string): string[] {
    return answer.split(/\n{2,}/).map((block) => block.trim()).filter(Boolean);
  }
}
