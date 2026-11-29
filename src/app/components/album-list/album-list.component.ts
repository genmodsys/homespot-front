import { Component, OnInit } from '@angular/core';
import { AlbumService } from '../../services/album.service';
import { Album } from '../../models/album';
import { CommonModule } from '@angular/common';
import { PlaybarComponent } from "../playbar/playbar.component";
import { SettingsComponent } from "../settings/settings.component";
import { AlbumComponent } from "../album/album.component";
import { AuthService } from '../../services/auth.service';
import { Subscription } from 'rxjs';
import { AlbumInfoService } from '../../services/albuminfo.service';
import { QueueComponent } from '../queue/queue.component';

interface CurrentPlaying {
  artist: string;
  album: string;
  durationMs: number;
  progressMs: number;
  track: string;
  image: string;
}

type SortField = 'addedAt' | 'artist' | 'rating';

@Component({
  selector: 'app-album-list',
  imports: [CommonModule, PlaybarComponent, AlbumComponent, QueueComponent, SettingsComponent],
  templateUrl: './album-list.component.html',
  styleUrl: './album-list.component.css'
})
export class AlbumListComponent implements OnInit {


  albums: Album[] = [];
  currentPlaying: CurrentPlaying = {
    artist: '',
    album: '',
    durationMs: 0,
    progressMs
      : 0,
    track: '',
    image: ''
  };
  errorMessage!: string;

  activeTab = "album"

  sortField: 'addedAt' | 'artist' | 'rating' = 'addedAt';
  sortDirection: 'asc' | 'desc' = 'desc';

  alphabet: string[] = [
    '#',
    'A', 'B', 'C', 'D', 'E', 'F', 'G',
    'H', 'I', 'J', 'K', 'L', 'M', 'N',
    'O', 'P', 'Q', 'R', 'S', 'T', 'U',
    'V', 'W', 'X', 'Y', 'Z'
  ];

  constructor(private albumService: AlbumService, public auth: AuthService, private albumInfoService: AlbumInfoService) { }

  selectedAlbum: any = null;
  baseUrl = AuthService.baseUrl;

  deleteAlbum(album: Album, event: MouseEvent): void {
    event.stopPropagation();

    if (!confirm(`Album "${album.album}" von ${album.artist} löschen?`)) {
      return;
    }


    this.albumService.deleteAlbum(album.id).subscribe({
      next: () => {
        // aus der aktuellen Liste entfernen
        this.albums = this.albums.filter(a => a.id !== album.id);
      },
      error: err => {
        console.error('Fehler beim Löschen des Albums', err);
      }
    });
  }

  selectAlbum(album: any): void {
    this.selectedAlbum = album;
  }


  ngOnInit(): void {
    this.status();
    this.auth.authError$.subscribe(error => {
      if (error) {
        this.errorMessage = error;
        console.error('Auth Error:', error);
      }
    });

    this.albumService.selectedAlbumUri$.subscribe(() => {
      this.activeTab = "album";
    });

    this.albumService.albumChanged$.subscribe(() => {
      this.searchAlbums(''); // Refresh the album list when an album is added
    });

    this.albumService.getAlbums().subscribe({
      next: data => this.albums = data,
      error: err => console.error('Fehler beim Laden der Alben ngOnInit()', err)
    });

  }

  



  status(): void {
    this.albumService.currentPlaying().subscribe({
      next: data => this.currentPlaying = data,
      error: err => console.error('Fehler bei Status-Abfrage', err)
    });
  }

  searchAlbums(searchString: string) {
    this.albumService.searchAlbums(searchString).subscribe({
      next: data => this.albums = data,
      error: err => console.error('Fehler bei Suche', err)
    });
  }

  searchSimilarAlbums(artist: string) {
    this.albumService.searchSimilarAlbums(artist).subscribe({
      next: data => this.albums = data,
      error: err => console.error('Fehler bei Suche', err)
    });
  }

  play(album: Album) {
    console.log('Playing album:', album.album, 'by', album.artist, 'URI:', album.uri);
    this.albumService.playAlbum(album.uri).subscribe({
      next: () => console.log('Spotify Play'),
      error: err => console.error('Fehler beim Play', err)
    });
  }



  setSort(field: SortField): void {
    this.sortField = field;
    if (this.sortField === field) {
      this.toggleSortDirection();
      return;
    }

    // Standardrichtung, weil die Alphabetische Sortierung für Künstlernamen aufsteigend ist, 
    // die Sortierung nach dem Hinzufügedatum und rating absteigend ist.
    this.sortDirection = field === 'artist' ? 'asc' : 'desc';

    this.sortAlbums();
  }

  toggleSortDirection(): void {
    this.sortDirection =
      this.sortDirection === 'asc' ? 'desc' : 'asc';

    this.sortAlbums();
  }

  sortAlbums(): void {
    this.albums.sort((a, b) => {

      let result: number;

      if (this.sortField === 'artist') {
        const artistA = this.getArtist(a).toLocaleLowerCase();
        const artistB = this.getArtist(b).toLocaleLowerCase();
        result = artistA.localeCompare(
          artistB,
          undefined,
          { sensitivity: 'base' }
        );
      } else if (this.sortField === 'addedAt') {
        const dateA = new Date(a.addedAt).getTime();
        const dateB = new Date(b.addedAt).getTime();
        result = dateA - dateB;
      } else if (this.sortField === 'rating') {
        result = a.rating - b.rating;
        if (result === 0) {
          result = -a.artist.localeCompare(b.artist, undefined, { sensitivity: 'base' });
        }
      } else {
        result = 0;
      }

      return this.sortDirection === 'asc'
        ? result
        : -result;
    });
  }

  getArtist(album: any): string {
    return album.artist?.[0] ?? '';
  }

  getArtistLetter(artist: any): string {
    if (!artist) {
      return '#';
    }

    const letter = artist.charAt(0).toUpperCase();

    return /[A-Z]/.test(letter) ? letter : '#';
  }

  scrollToArtist(letter: string): void {
    this.sortField = 'artist';
    this.sortDirection = 'asc'
    this.sortAlbums();

    const element = document.getElementById('artist-' + letter);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  }

  rateUp(album: Album, event: MouseEvent) {
    event.stopPropagation();
    const rating = (album.rating ?? -1) + 1;
    this.setRating(album, rating);
  }

  rateDown(album: Album, event: MouseEvent) {
    event.stopPropagation();
    const rating = (album.rating ?? -1) - 1;
    this.setRating(album, rating);
  }

  private setRating(album: Album, rating: number) {
    this.albumInfoService.save(album.id, {
      genre: album.genre ?? null,
      rating: rating
    }).subscribe(info => {
      album.rating = info.rating;
      album.genre = info.genre;
    });
  }

}
