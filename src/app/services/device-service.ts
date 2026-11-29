import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface SpotifyDevice {
  id: string;
  name: string;
  type: string;
  is_restricted: boolean;
}

export interface SelectedSpotifyDevice {
  id: number;
  deviceId: string;
  deviceName: string;
}

@Injectable({
  providedIn: 'root'
})
export class DeviceService {


  constructor(private http: HttpClient) {}

  getDevices(): Observable<SpotifyDevice[]> {
    return this.http.get<SpotifyDevice[]>(
      `${AuthService.baseUrl}/sp/devices`,
      { withCredentials: true }
    );
  }

  getSelectedDevice(): Observable<SelectedSpotifyDevice> {
    return this.http.get<SelectedSpotifyDevice>(
      `${AuthService.baseUrl}/settings/device`,
      { withCredentials: true }
    );
  }

  saveDevice(device: SpotifyDevice): Observable<SelectedSpotifyDevice> {
    return this.http.put<SelectedSpotifyDevice>(
      `${AuthService.baseUrl}/settings/device`,
      {
        deviceId: device.id,
        deviceName: device.name
      },
      { withCredentials: true }
    );
  }
}