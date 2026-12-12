import { Injectable } from "@angular/core";
import { AuthService } from "./auth.service";
import { Observable } from "rxjs";
import { HttpClient } from "@angular/common/http";


export interface SleepSchedule {
  id: number;
  sleepTime: string | null;
  active: boolean;
  lastRunTime: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class SleepService {

  constructor(private http: HttpClient) { }

  getSleepSchedule(): Observable<SleepSchedule> {
    console.log('Fetching sleep schedule...');
    return this.http.get<SleepSchedule>(
      `${AuthService.baseUrl}/settings/sleep`
    );
  }

  saveSleepSchedule(schedule: SleepSchedule): Observable<void> {
    return this.http.put<void>(
      `${AuthService.baseUrl}/settings/sleep`,
      schedule
    );
  }
}