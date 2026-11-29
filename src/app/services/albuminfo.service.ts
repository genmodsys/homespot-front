import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AlbumInfo } from '../models/albuminfo';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class AlbumInfoService {


  private baseUrl = AuthService.baseUrl;
  constructor(private http: HttpClient) {}

  get(albumId: number): Observable<AlbumInfo> {
    return this.http.get<AlbumInfo>(
      `${this.baseUrl}/album-info/${albumId}`
    );
  }

  save(albumId: number, info: AlbumInfo): Observable<AlbumInfo> {
    return this.http.put<AlbumInfo>(
      `${this.baseUrl}/album-info/${albumId}`,
      info
    );
  }
}
