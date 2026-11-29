import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PlaybackSchedule } from '../models/playback-schedule';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class PlaybackScheduleService {

  private readonly url = AuthService.baseUrl + "/settings/playback";

  constructor(private http: HttpClient) { }

  load(): Observable<PlaybackSchedule[]> {
    let x = this.http.get<PlaybackSchedule[]>(this.url);
    return x;
  }

  save(schedules: PlaybackSchedule[]):
    Observable<PlaybackSchedule[]> {
    return this.http.put<PlaybackSchedule[]>(
      this.url, schedules, { withCredentials: true }
    );
  }
}