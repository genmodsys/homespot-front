import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { AlbumService } from '../../services/album.service';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { Album } from '../../models/album';
import { TimePipe } from '../../pipes/time.pipe';


@Component({
  selector: 'app-album',
  imports: [CommonModule, TimePipe],

  templateUrl: './album.component.html',
  styleUrl: './album.component.css'
})

export class AlbumComponent implements OnInit, OnDestroy {
  addingAlbum: boolean = false;


  @Input() selectedAlbum: any;
  private subscription?: Subscription;

  currentTrackUri: string | null = null;

  constructor(private albumService: AlbumService, private http: HttpClient) { }

  ngOnInit(): void {
    this.subscription =
      this.albumService.selectedAlbumUri$.subscribe(uri => {
        if (uri) {
          this.loadAlbum(uri);
        }

      });

    this.albumService.currentTrack$.subscribe(uri => {
      this.currentTrackUri = uri;
    });

  }



  loadAlbum(uri: string) {

    this.http.get<any>(`${AuthService.baseUrl}/albums/` + uri).subscribe(album => {
      this.selectedAlbum = album;
    });
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
  }

  copyUri(uri: string): void {

    if (navigator.clipboard) {
      // works only on secure contexts (https or localhost)
      navigator.clipboard.writeText(uri);
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = uri;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';

      document.body.appendChild(textarea);
      textarea.select();

      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
  }

  playAlbumTrack(uri: string) {
    this.albumService.playAlbumTrack(uri).subscribe({
      next: () => console.log('Spotify Play'),
      error: err => console.error('Fehler beim Play', err)
    });
  }
  addAlbumToLibrary(uri: string) {
    this.addingAlbum = true;

    this.http.post<Album>(
      `${AuthService.baseUrl}/sp/addalbum/${encodeURIComponent(uri)}`,
      {}
    ).subscribe({
      next: album => {
        this.selectedAlbum = album;
        this.addingAlbum = false;

        this.albumService.notifyAlbumChanged();
        this.loadAlbum(uri);
      },
      error: err => {
        console.error("Error adding album to library", err);
        this.addingAlbum = false;
      }
    });
  }

  addTracksToAlbum(album: Album): void {
    this.albumService.addTracksToAlbum(album.uri).subscribe({
      next: updatedAlbum => {
        this.selectedAlbum = updatedAlbum;
      },
      error: err => {
        console.error("Could not load tracks", err);
      }
    });
  }

}
