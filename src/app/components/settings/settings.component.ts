
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { PlaybackSchedule } from '../../models/playback-schedule';
import { PlaybackScheduleService } from '../../services/playback-schedule.service';
import { AlbumService } from '../../services/album.service';
import { DeviceService, SpotifyDevice } from '../../services/device-service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css']
})
export class SettingsComponent implements OnInit {

  schedules: PlaybackSchedule[] = [];
  loading = false;
  saving = false;
  message = '';
  error = '';

  importing = false;

  devices: SpotifyDevice[] = [];
  selectedDeviceId = '';


  private readonly dayOrder = [
    'MONDAY', 'TUESDAY', 'WEDNESDAY',
    'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'
  ];

  readonly dayNames: Record<string, string> = {
    MONDAY: 'Montag',
    TUESDAY: 'Dienstag',
    WEDNESDAY: 'Mittwoch',
    THURSDAY: 'Donnerstag',
    FRIDAY: 'Freitag',
    SATURDAY: 'Samstag',
    SUNDAY: 'Sonntag'
  };

  constructor(
    private http: HttpClient,
    private playbackScheduleService: PlaybackScheduleService,
    private albumService: AlbumService,
    private deviceService: DeviceService

  ) { }

  ngOnInit(): void {
    this.loading = true;

    this.loadDevices();

    this.playbackScheduleService.load().subscribe({
      next: schedules => {
        this.schedules = schedules.map(s => ({
          ...s,
          time: s.time.substring(0, 5)
        }));
        this.loading = false;
      },
      error: () => {
        this.error = 'Error loading settings.';
        this.loading = false;
      }
    });
  }

  loadDevices(): void {
    this.deviceService.getDevices().subscribe(devices => {
      this.devices = devices;

      this.deviceService.getSelectedDevice()
        .subscribe(setting => {
          this.selectedDeviceId = setting.deviceId;
        });
    });
  }

  saveDevice(deviceId: string): void {
    const device = this.devices.find(d => d.id === deviceId);

    if (!device) {
      return;
    }
    this.deviceService.saveDevice(device).subscribe({
      next: () => console.log('Spotify device saved:', device.name),
      error: err => console.error('Could not save device', err)
    });
  }

  save(): void {
    this.saving = true;
    this.message = '';
    this.error = '';

    const payload = this.schedules.map(s => ({
      ...s,
      time: s.time.length === 5 ? s.time + ':00' : s.time
    }));

    this.playbackScheduleService.save(payload).subscribe({
      next: schedules => {
        this.schedules = schedules.map(s => ({
          ...s,
          time: s.time.substring(0, 5)
        }));
        this.message = 'Settings saved.';
        this.saving = false;
      },
      error: () => {
        this.error = 'Failed to save settings.';
        this.saving = false;
      }
    });
  }

  refreshImport() {
    this.importing = true;

    this.http.post(`${AuthService.baseUrl}/sp/import`, {})
      .subscribe({
        next: () => {
          this.importing = false;
          this.albumService.notifyAlbumChanged();
        },
        error: err => {
          console.error('Import failed', err);
          this.importing = false;
        }
      });
  }
}
