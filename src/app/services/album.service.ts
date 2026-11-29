import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Album } from '../models/album';
import { EMPTY, map, Observable, of, Subject, switchMap } from 'rxjs';
import { AuthService } from './auth.service';
import { BehaviorSubject } from 'rxjs';
import { Track } from '../models/track';
import { Queue } from '../models/queue';


@Injectable({
  providedIn: 'root'
})

export class AlbumService {

  private selectedAlbumUriSubject = new BehaviorSubject<string | null>(null);

  selectedAlbumUri$ = this.selectedAlbumUriSubject.asObservable();

  private currentTrackSubject = new BehaviorSubject<string | null>(null);

  currentTrack$ = this.currentTrackSubject.asObservable();
  importing : boolean = false;

  constructor(private http: HttpClient, private authService: AuthService) { }

  private albumChanged = new Subject<void>();

  albumChanged$ = this.albumChanged.asObservable();

  notifyAlbumChanged() {
    this.albumChanged.next();
  }

  setSelectedAlbumUri(uri: string) {
    this.selectedAlbumUriSubject.next(uri);
  }

  setCurrentTrack(uri: string | null) {
    this.currentTrackSubject.next(uri);
  }
  getAlbums(): Observable<Album[]> {
    return this.http.get<Album[]>(`${AuthService.baseUrl}/albums`);
  }

  deleteAlbum(id: number): Observable<void> {
    return this.http.delete<void>(`${AuthService.baseUrl}/albums/${id}`);
  }

  searchAlbums(searchString: string): Observable<Album[]> {
    return this.http.get<Album[]>(`${AuthService.baseUrl}/albums?name=${searchString}`);
  }

  searchSimilarAlbums(artist: string): Observable<Album[]> {
    return this.http.get<Album[]>(`${AuthService.baseUrl}/albums/similar/${artist}`);
  }

  currentPlaying(): Observable<any> {
    return this.authService.checkAuth().pipe(
      switchMap(loggedIn => {
        if (!loggedIn) {

          this.authService.redirectToLogin();
          console.log('User is not logged in');
          return EMPTY;
        }
        let ret = this.http.get(
          `${AuthService.baseUrl}/auth/status`
        );
        return ret;
      })
    )
  }

  play(): Observable<any> {
    return this.http.get(
      `${AuthService.baseUrl}/sp/play`);
  }

  pause(): Observable<any> {
    return this.http.get(`${AuthService.baseUrl}/sp/pause`);
  }


  previous(): Observable<any> {
    return this.http.get(
      `${AuthService.baseUrl}/sp/previous`);
  }

  next(): Observable<any> {

    return this.http.get(
      `${AuthService.baseUrl}/sp/next`
    );

  }
  playAlbum(uri: string): Observable<any> {
    console.log('Playing album with URI:', uri);
    return this.http.get(
      `${AuthService.baseUrl}/sp/play?uri=${uri}`
    );
  }


  playTrack(uri: string): Observable<any> {
    return this.http.get(
      `${AuthService.baseUrl}/sp/playtrack?uri=${uri}`
    );
  }


  // play track from album and following tracks from album
  playAlbumTrack(uri: string): Observable<any> {
    return this.http.get(
      `${AuthService.baseUrl}/sp/playalbumtrack?uri=${uri}`
    );
  }

  getQueue(): Observable<Track[]> {
    return this.http.get<Queue>(
      `${AuthService.baseUrl}/sp/queue`,
      { withCredentials: true }
    ).pipe(
      map(q => q.queue)
    );
  }

  seek(positionMs: number): Observable<any> {
    return this.http.put(
      `${AuthService.baseUrl}/sp/seek`,
      null,
      {
        params: { positionMs: positionMs }
      }
    );
  }

  addTracksToAlbum(uri: string): Observable<Album> {
    return this.http.put<Album>(
      `${AuthService.baseUrl}/albums/tracks`,
      null,
      {
        params: { uri }
      }
    );
  }


}
